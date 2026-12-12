import { config } from "../config/env.js";
import stripe from "../config/stripe.js";
import User from "../models/user.js";
import AppError from "../utils/AppError.js";
import { isUserPremium } from "../utils/membership.js";
import { fulfillCheckout, activate } from "../services/billing.js";

export default {
  async createPayment(req, res, next) {
    try {
      if (!req.user) throw new AppError("Sign in to continue.", 401);
      if (isUserPremium(req.user)) throw new AppError("Premium is already active.", 409);
      if (!config.stripe.stripePriceId) throw new AppError("Stripe price is not configured.", 500);
      const clientUrl = config.corsOrigin.split(",")[0].trim();
      const metadata = { userId: String(req.user._id) };
      const session = await stripe.checkout.sessions.create({
        mode: "subscription",
        payment_method_types: ["card"],
        customer_email: req.user.email,
        line_items: [{ price: config.stripe.stripePriceId, quantity: 1 }],
        metadata,
        subscription_data: { metadata },
        success_url: clientUrl + "/success?session_id={CHECKOUT_SESSION_ID}",
        cancel_url: clientUrl + "/cancel",
      });
      if (!session.url) throw new AppError("Could not start checkout.", 502);
      res.json({ url: session.url });
    } catch (err) { next(err); }
  },

  async confirm(req, res, next) {
    try {
      const id = req.body?.sessionId;
      if (!req.user) throw new AppError("Sign in to continue.", 401);
      if (typeof id !== "string" || !/^cs_[a-zA-Z0-9_]{1,250}$/.test(id)) {
        throw new AppError("Missing or invalid checkout reference.", 400);
      }
      const session = await stripe.checkout.sessions.retrieve(id);
      res.json(await fulfillCheckout(session, req.user._id));
    } catch (err) { next(err); }
  },

  async stripeWebhook(req, res, next) {
    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, req.headers["stripe-signature"], config.stripe.webhookSecret);
    } catch {
      return next(new AppError("Invalid webhook signature.", 400));
    }
    try {
      const object = event.data.object;
      let result;
      if (event.type === "checkout.session.completed" && object.mode === "subscription" &&
          object.metadata?.userId && object.payment_status === "paid") {
        result = await fulfillCheckout(object);
      } else if (event.type === "invoice.paid" && object.billing_reason === "subscription_cycle") {
        const linked = object.parent?.subscription_details;
        const id = linked?.subscription || object.subscription;
        if (id) {
          const user = await User.findOne({ stripeSubscriptionId: id });
          if (user) result = await activate(user._id, id, object.customer);
        }
      } else if (event.type === "customer.subscription.deleted") {
        await User.updateOne({ stripeSubscriptionId: object.id }, {
          $set: { plan: "FREE", subscriptionStatus: "expired" },
          $unset: { subscriptionStartDate: "", subscriptionEndDate: "" },
        });
      }
      if (result && result.receipt !== "sent") {
        return res.status(503).json({ received: false });
      }
      res.json({ received: true });
    } catch (err) { next(err); }
  },
};
