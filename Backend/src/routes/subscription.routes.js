import express from "express";
import {protect} from "../middleware/auth.middleware.js"

import SubscriptionController from "../controllers/subscription.js";

const router = express.Router();
router.post("/checkout", protect, SubscriptionController.createPayment);

router.post("/confirm", protect, SubscriptionController.confirm);
export default router;
