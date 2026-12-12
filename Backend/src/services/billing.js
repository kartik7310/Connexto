import mongoose from "mongoose";
import { config } from "../config/env.js";
import stripe from "../config/stripe.js";
import User from "../models/user.js";
import AppError from "../utils/AppError.js";
import { sendPaymentReceiptEmail } from "../mails/paymentReceipt.js";
import logger from "../config/logger.js";

const Receipt = mongoose.model("PaymentReceipt", new mongoose.Schema({
  _id: String, // Stripe invoice ID is unique across webhook and redirect attempts.
  processingUntil: Date,
  sentAt: Date,
}));

async function deliver(invoiceId, user, details) {
  // The lease lets another attempt recover if this process exits mid-send.
  await Receipt.updateOne({ _id: invoiceId }, { $setOnInsert: { processingUntil: new Date(0) } }, { upsert: true });
  const claim = await Receipt.findOneAndUpdate(
    { _id: invoiceId, sentAt: null, processingUntil: { $lte: new Date() } },
    { $set: { processingUntil: new Date(Date.now() + 60000) } }
  );
  if (!claim) return (await Receipt.findById(invoiceId))?.sentAt ? "sent" : "sending";
  try {
    await sendPaymentReceiptEmail(user.email, user.firstName, details);
  } catch (err) {
    logger.error("Receipt delivery failed for " + invoiceId + ": " + err.message);
    await Receipt.updateOne({ _id: invoiceId }, { $set: { processingUntil: new Date(0) } });
    return "failed";
  }
  await Receipt.updateOne({ _id: invoiceId }, { $set: { sentAt: new Date() } });
  return "sent";
}

export async function fulfillCheckout(session, accountId) {
  const userId = session.metadata?.userId;
  if (!userId || (accountId && userId !== String(accountId))) {
    throw new AppError("This checkout does not belong to this account.", 403);
  }
  if (session.mode !== "subscription" || session.status !== "complete" ||
      session.payment_status !== "paid" || !session.subscription) {
    throw new AppError("Payment is not confirmed yet.", 409);
  }
  return activate(userId, session.subscription, session.customer);
}

export async function activate(userId, subscriptionId, customerId) {
  const subscription = await stripe.subscriptions.retrieve(subscriptionId, { expand: ["latest_invoice"] });
  const item = subscription.items.data.find(i => i.price.id === config.stripe.stripePriceId);
  const invoice = subscription.latest_invoice;
  const end = item?.current_period_end ?? subscription.current_period_end;
  if (!item || !customerId || subscription.customer !== customerId ||
      subscription.status !== "active" || !(end * 1000 > Date.now()) ||
      invoice?.status !== "paid" || invoice.customer !== customerId) {
    throw new AppError("No current paid Premium subscription was found.", 409);
  }

  const membership = {
    plan: "PREMIUM", subscriptionStatus: "active",
    subscriptionStartDate: new Date(subscription.start_date * 1000),
    subscriptionEndDate: new Date(end * 1000),
  };
  const user = await User.findOneAndUpdate(
    { _id: userId, $or: [
      { stripeSubscriptionId: subscriptionId }, { plan: "FREE" },
      { stripeSubscriptionId: null }, { subscriptionEndDate: { $lte: new Date() } },
    ] },
    { $set: { ...membership, stripeSubscriptionId: subscriptionId, stripeCustomerId: customerId } },
    { new: true, projection: { email: 1, firstName: 1 } }
  );
  if (!user) throw new AppError("Unable to match this subscription to your account.", 409);

  const currency = invoice.currency.toUpperCase();
  const money = new Intl.NumberFormat("en-IN", { style: "currency", currency });
  const details = {
    amount: money.format(invoice.amount_paid / 10 ** money.resolvedOptions().maximumFractionDigits),
    transactionId: invoice.number || invoice.id,
    date: new Date((invoice.status_transitions?.paid_at || invoice.created) * 1000)
      .toLocaleDateString("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }),
    invoiceUrl: invoice.invoice_pdf || invoice.hosted_invoice_url,
  };
  const receipt = await deliver(invoice.id, user, details);
  return { membership, details, receipt };
}
