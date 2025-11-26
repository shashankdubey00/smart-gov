import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./src/config/db.js";

import authRoutes from "./src/routes/authRoutes.js";
import applicationRoutes from "./src/routes/applicationRoutes.js";
import officialRoutes from "./src/routes/officialRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";
import otpRoutes from "./src/routes/otpRoutes.js";
import feedbackRoutes from "./src/routes/feedbackRoutes.js";
import blockchainRoutes from "./src/routes/blockchainRoutes.js";

import { startAiEngine } from "./src/services/aiEngine.js";

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// DB Connection
connectDB();

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/application", applicationRoutes);
app.use("/api/official", officialRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/otp", otpRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/blockchain", blockchainRoutes);

// Root route
app.get("/", (req, res) => {
  res.send("SmartGov Backend Running...");
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);

  try {
    startAiEngine();
  } catch (err) {
    console.error("Failed to start AI Engine:", err);
  }
});
