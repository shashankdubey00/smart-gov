import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

import {
  getAllApplications,
  addOfficial,
  removeOfficial,
  updateAutoApproval,
  getDashboardStats,
  getAiLogs,
} from "../controllers/adminController.js";

const router = express.Router();

// GET all applications
router.get("/applications", authMiddleware, adminMiddleware, getAllApplications);

// ADD official
router.post("/official/add", authMiddleware, adminMiddleware, addOfficial);

// REMOVE official
router.delete("/official/remove/:officialId", authMiddleware, adminMiddleware, removeOfficial);

// UPDATE auto approval days
router.put("/auto-approval", authMiddleware, adminMiddleware, updateAutoApproval);

// DASHBOARD stats
router.get("/dashboard", authMiddleware, adminMiddleware, getDashboardStats);
router.get("/ai-logs", authMiddleware, adminMiddleware, getAiLogs);

export default router;
