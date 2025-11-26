import Application from "../models/Application.js";
import User from "../models/User.js";

// GET applications assigned to official
export const getAssignedApplications = async (req, res) => {
  try {
    const officialId = req.user.id;

    const apps = await Application.find({ assignedOfficial: officialId })
      .sort({ updatedAt: -1 });

    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// UPDATE status of application
export const updateApplicationStatus = async (req, res) => {
  try {
    const { appId } = req.params;
    const { status } = req.body;
    const officialId = req.user.id;

    const allowed = [
      "IN_PROGRESS",
      "APPROVED",
      "REJECTED"
    ];

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const app = await Application.findOne({
      _id: appId,
      assignedOfficial: officialId
    });

    if (!app) {
      return res.status(404).json({ message: "Application not found" });
    }

    app.status = status;
    app.lastUpdated = Date.now();

    await app.save();

    res.json({
      message: "Status updated",
      application: app
    });

  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// ASSIGN application to official (Admin use or auto-assignment use)
export const getAssignmentQueue = async (req, res) => {
  try {
    const [pendingApps, officials] = await Promise.all([
      Application.find({
        status: { $in: ["SUBMITTED", "ASSIGNED"] },
        assignedOfficial: null,
      }).sort({ createdAt: 1 }),
      User.find({ role: "official" }).select("name email"),
    ]);

    res.json({
      pendingApps,
      officials,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

export const assignApplication = async (req, res) => {
  try {
    const { appId, officialId } = req.body;

    const official = await User.findById(officialId);

    if (!official || official.role !== "official") {
      return res.status(400).json({ message: "Invalid official" });
    }

    const app = await Application.findById(appId);

    if (!app) {
      return res.status(404).json({ message: "Application not found" });
    }

    app.assignedOfficial = officialId;
    if (app.status === "SUBMITTED") {
      app.status = "ASSIGNED";
    }
    app.lastUpdated = Date.now();

    await app.save();

    res.json({
      message: "Application assigned",
      application: app,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};
