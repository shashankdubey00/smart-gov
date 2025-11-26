import Application from "../models/Application.js";
import crypto from "crypto";

// Generate unique tracking ID
const generateTrackingId = () => {
  return "TRK-" + crypto.randomBytes(4).toString("hex").toUpperCase();
};

// SUBMIT an application
export const submitApplication = async (req, res) => {
  try {
    const { title, description } = req.body;
    const citizenId = req.user.id; // from JWT

    const trackingId = generateTrackingId();

    const app = await Application.create({
      citizenId,
      title,
      description,
      trackingId,
    });

    res.json({
      message: "Application submitted successfully",
      application: app,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// GET all applications for logged-in citizen
export const getMyApplications = async (req, res) => {
  try {
    const citizenId = req.user.id;

    const apps = await Application.find({ citizenId }).sort({ createdAt: -1 });

    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// GET application by tracking ID (public tracking)
export const trackApplication = async (req, res) => {
  try {
    const { trackingId } = req.params;

    const app = await Application.findOne({ trackingId });

    if (!app)
      return res.status(404).json({ message: "Invalid tracking ID" });

    res.json(app);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// GET single application by ID
export const getApplicationById = async (req, res) => {
  try {
    const app = await Application.findById(req.params.id);

    if (!app)
      return res.status(404).json({ message: "Application not found" });

    res.json(app);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};
