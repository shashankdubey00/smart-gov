import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

import {
  submitFeedback,
  getFeedbackForApplication,
  getAllFeedback,
} from "../controllers/feedbackController.js";

const router = express.Router();

// Citizen submits feedback
router.post("/submit", authMiddleware, submitFeedback);

// Get feedback for application (citizen or official or admin)
router.get("/application/:applicationId", authMiddleware, getFeedbackForApplication);

// Admin gets all feedback
router.get("/all", authMiddleware, adminMiddleware, getAllFeedback);

export default router;
