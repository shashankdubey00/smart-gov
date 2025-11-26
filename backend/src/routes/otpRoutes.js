import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { requestOtp, verifyOtp } from "../controllers/otpController.js";

const router = express.Router();

// Request OTP for feedback (authenticated)
router.post("/request", authMiddleware, requestOtp);

// Verify OTP (authenticated)
router.post("/verify", authMiddleware, verifyOtp);

export default router;
