import User from "../models/User.js";
import Application from "../models/Application.js";
import SystemConfig from "../models/SystemConfig.js";
import { listAiLogs } from "../services/aiLogService.js";

// GET all applications
export const getAllApplications = async (req, res) => {
  try {
    const apps = await Application.find().sort({ createdAt: -1 });
    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// ADD a new official
export const addOfficial = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: "Email already exists" });

    const official = await User.create({
      name,
      email,
      phone,
      password,
      role: "official",
    });

    res.json({ message: "Official added successfully", official });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// REMOVE official
export const removeOfficial = async (req, res) => {
  try {
    const { officialId } = req.params;

    await User.findByIdAndDelete(officialId);

    res.json({ message: "Official removed successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// UPDATE auto-approval days
export const updateAutoApproval = async (req, res) => {
  try {
    const { days } = req.body;

    let config = await SystemConfig.findOne();
    if (!config) config = await SystemConfig.create({ autoApprovalDays: days });

    config.autoApprovalDays = days;
    await config.save();

    res.json({ message: "Auto-approval days updated", config });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// GET admin dashboard stats
export const getDashboardStats = async (req, res) => {
  try {
    const total = await Application.countDocuments();
    const approved = await Application.countDocuments({ status: "APPROVED" });
    const pending = await Application.countDocuments({ status: "SUBMITTED" });
    const assigned = await Application.countDocuments({ status: "ASSIGNED" });

    res.json({
      total,
      approved,
      pending,
      assigned,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

export const getAiLogs = async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 50;
    const logs = await listAiLogs(limit);
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};
