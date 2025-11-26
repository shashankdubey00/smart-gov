import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

import {
  storeHashController,
  getChainController,
  verifyChainController,
} from "../controllers/blockchainController.js";

const router = express.Router();

// store hash for application (can be called on approval) - requires auth (official or admin)
router.post("/store/:applicationId", authMiddleware, storeHashController);

// get full chain (admin only)
router.get("/chain", authMiddleware, adminMiddleware, getChainController);

// verify chain integrity (admin only)
router.get("/verify", authMiddleware, adminMiddleware, verifyChainController);

export default router;
