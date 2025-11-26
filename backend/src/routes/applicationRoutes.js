import express from "express";
import {
  submitApplication,
  getMyApplications,
  trackApplication,
  getApplicationById,
} from "../controllers/applicationController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// POST /api/application/submit
router.post("/submit", authMiddleware, submitApplication);

// GET /api/application/my
router.get("/my", authMiddleware, getMyApplications);

// GET /api/application/track/:trackingId
router.get("/track/:trackingId", trackApplication);

// GET /api/application/:id
router.get("/:id", authMiddleware, getApplicationById);

export default router;
