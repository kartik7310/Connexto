import mongoose from "mongoose";
import { isUserPremium } from "../utils/membership.js";
import AppError from "../utils/AppError.js";

const limits = {
  connections: { max: 5, label: "connection requests" },
  messages: { max: 10, label: "chat messages" },
  blogs: { max: 3, label: "blog posts" },
};

const DailyUsage = mongoose.model("DailyUsage", new mongoose.Schema({
  _id: String,
  count: { type: Number, required: true },
  expiresAt: { type: Date, expires: 0 },
}));

const dayMs = 86400000;
const istOffset = 330 * 60000;

export async function withDailyLimit(user, action, save) {
  if (!user?._id) throw new AppError("Please sign in.", 401);
  if (isUserPremium(user)) return save();

  const { max, label } = limits[action];
  const day = Math.floor((Date.now() + istOffset) / dayMs);
  const _id = [user._id, action, day].join(":");
  const expiresAt = new Date((day + 1) * dayMs - istOffset);

  // Initialize separately so concurrent first requests share one counter.
  await DailyUsage.updateOne({ _id }, { $setOnInsert: { count: 0, expiresAt } }, { upsert: true });
  const reservation = await DailyUsage.updateOne(
    { _id, count: { $lt: max } }, { $inc: { count: 1 } }
  );
  if (!reservation.modifiedCount) {
    throw new AppError(
      "Daily free limit reached. You get " + max + " " + label +
      " per day. Try again after midnight IST or upgrade to Premium.", 429
    );
  }
  try {
    return await save();
  } catch (error) {
    await DailyUsage.updateOne({ _id, count: { $gt: 0 } }, { $inc: { count: -1 } });
    throw error;
  }
}

// Wrap only the write, so invalid input, cache operations and response errors
// cannot consume or refund a successfully saved action.
export function dailyLimit(action) {
  return (req, res, next) => {
    req.withDailyLimit = save => withDailyLimit(req.user, action, save);
    next();
  };
}
