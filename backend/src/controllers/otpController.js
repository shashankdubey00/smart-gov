import { sendOtp, verifyOtpCode } from "../services/otpService.js";
import User from "../models/User.js";

export const requestOtp = async (req, res) => {
  try {
    const { applicationId } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    // optional: ensure application belongs to user if provided
    if (applicationId) {
      // do a basic check in controller if needed (skip for speed)
    }

    const result = await sendOtp({ userId, applicationId, purpose: "feedback", ttlMinutes: 5 });

    return res.json({ message: "OTP sent (mock)", ...result });
  } catch (err) {
    console.error("requestOtp error:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { applicationId, code } = req.body;
    const userId = req.user?.id;

    if (!userId) return res.status(401).json({ message: "Authentication required" });
    if (!code) return res.status(400).json({ message: "OTP code required" });

    const result = await verifyOtpCode({ userId, code, applicationId, purpose: "feedback" });

    if (!result.ok) return res.status(400).json({ message: result.message || "OTP invalid" });

    return res.json({ message: "OTP verified", recordId: result.recordId });
  } catch (err) {
    console.error("verifyOtp error:", err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
};
