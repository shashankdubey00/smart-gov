import Feedback from "../models/Feedback.js";
import OtpRecord from "../models/OtpRecord.js";
import Application from "../models/Application.js";

// Simple rule-based sentiment score
const computeSentiment = (rating, comment) => {
  let score = rating * 2; // rating weight
  
  const negativeWords = ["bad", "slow", "delay", "poor", "worst"];
  const positiveWords = ["good", "fast", "excellent", "great", "nice"];
  
  const commentLower = comment.toLowerCase();
  
  negativeWords.forEach(word => {
    if (commentLower.includes(word)) score -= 1;
  });
  positiveWords.forEach(word => {
    if (commentLower.includes(word)) score += 1;
  });
  
  return Math.max(0, Math.min(score, 10)); // keep in 0-10 range
};

// SUBMIT feedback
export const submitFeedback = async (req, res) => {
  try {
    const userId = req.user.id;
    const { applicationId, rating, comment, otpCode } = req.body;

    if (!applicationId || !rating || !otpCode) {
      return res.status(400).json({ message: "Application ID, rating, and OTP code are required" });
    }

    // Check application belongs to user
    const app = await Application.findById(applicationId);
    if (!app || String(app.citizenId) !== String(userId)) {
      return res.status(403).json({ message: "This application does not belong to you" });
    }

    // Check OTP record
    const otpRec = await OtpRecord.findOne({
      userId,
      applicationId,
      code: otpCode,
      purpose: "feedback",
      used: true,       // must be used & verified already
    });

    if (!otpRec) {
      return res.status(400).json({ message: "OTP not verified. Verify OTP first." });
    }

    const sentimentScore = computeSentiment(rating, comment || "");

    const feedback = await Feedback.create({
      applicationId,
      userId,
      rating,
      comment,
      otpVerified: true,
      sentimentScore,
    });

    return res.json({
      message: "Feedback submitted successfully",
      feedback,
    });
  } catch (err) {
    console.error("submitFeedback error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET feedback for one application
export const getFeedbackForApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;

    const feedback = await Feedback.find({ applicationId }).sort({ createdAt: -1 });

    res.json(feedback);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// ADMIN: list all feedback
export const getAllFeedback = async (req, res) => {
  try {
    const feedbackList = await Feedback.find().sort({ createdAt: -1 });
    res.json(feedbackList);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
