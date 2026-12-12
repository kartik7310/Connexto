import express from "express";
import {protect} from "../middleware/auth.middleware.js"
import ConnectionController from "../controllers/connectionRequest.js";
import { dailyLimit } from "../middleware/dailyLimits.js";
const router = express.Router();
router.post("/request/send/:status/:toUserId", protect, dailyLimit("connections"), ConnectionController.sendConnectionRequest);
router.post("/request/review/:requestId/:status", protect, ConnectionController.reviewConnectionRequests);



export default router;
