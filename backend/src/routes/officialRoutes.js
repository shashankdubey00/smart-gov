import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";
import {
  getAssignedApplications,
  updateApplicationStatus,
  assignApplication,
  getAssignmentQueue,
} from "../controllers/officialController.js";

const router = express.Router();

// GET assigned applications
router.get("/assigned", authMiddleware, getAssignedApplications);

// UPDATE status of application
router.put("/update-status/:appId", authMiddleware, updateApplicationStatus);

// ASSIGN application (admin use)
router.post("/assign", authMiddleware, adminMiddleware, assignApplication);
router.get("/queue", authMiddleware, adminMiddleware, getAssignmentQueue);

export default router;

