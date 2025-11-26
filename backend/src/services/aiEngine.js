/**
 * Rule-based AI Engine (Option A)
 *
 * Responsibilities:
 * - Periodically scan applications
 * - Detect delays and trigger notifications
 * - Auto-assign unassigned applications to least-loaded official
 * - Auto-approve applications older than SystemConfig.autoApprovalDays
 *
 * This module uses node-cron. It is intentionally simple and rule-based.
 */

import cron from "node-cron";
import Application from "../models/Application.js";
import User from "../models/User.js";
import SystemConfig from "../models/SystemConfig.js";
import { notifyOfficial, notifyCitizen, notifyAdmin } from "./notificationService.js";
import { daysBetween } from "../utils/dateUtils.js";
import { recordAiLog } from "./aiLogService.js";

// defaults (can be overridden by SystemConfig or admin settings later)
const DEFAULT_ASSIGN_DAYS = 2;
const DEFAULT_OFFICIAL_INACTIVE_DAYS = 3;
const DEFAULT_CRON_EXPRESSION = "*/30 * * * *"; // every 30 minutes

// helper: find least-loaded official (simple round-robin by count)
const findLeastLoadedOfficial = async () => {
  const officials = await User.find({ role: "official" });
  if (!officials || officials.length === 0) return null;

  const counts = await Promise.all(
    officials.map(async (o) => {
      const count = await Application.countDocuments({
        assignedOfficial: o._id,
        status: { $in: ["ASSIGNED", "IN_PROGRESS", "SUBMITTED"] },
      });
      return { official: o, count };
    })
  );

  counts.sort((a, b) => a.count - b.count);
  return counts[0].official;
};

const safeLoadConfig = async () => {
  const conf = (await SystemConfig.findOne()) || { autoApprovalDays: 30 };
  return {
    autoApprovalDays: conf.autoApprovalDays ?? 30,
    assignDays: DEFAULT_ASSIGN_DAYS,
    inactiveDays: DEFAULT_OFFICIAL_INACTIVE_DAYS,
  };
};

export const scanApplicationsOnce = async () => {
  try {
    const cfg = await safeLoadConfig();
    const now = new Date();

    // 1) AUTO-ASSIGN unassigned apps older than cfg.assignDays
    const unassignedApps = await Application.find({
      status: "SUBMITTED",
      assignedOfficial: null,
    });

    for (const app of unassignedApps) {
      const ageDays = daysBetween(app.createdAt, now);
      if (ageDays >= cfg.assignDays) {
        const official = await findLeastLoadedOfficial();
        if (official) {
          app.assignedOfficial = official._id;
          app.status = "ASSIGNED";
          app.lastUpdated = now;
          await app.save();

          await notifyOfficial(
            official._id,
            "New Assignment",
            `Application ${app.trackingId} has been assigned to you.`,
            { applicationId: app._id }
          );

          await notifyAdmin(
            "Auto-assigned application",
            `Application ${app.trackingId} auto-assigned to ${official.email}`
          );
          await recordAiLog("AUTO_ASSIGN", app._id, {
            trackingId: app.trackingId,
            official: official._id,
          });
        } else {
          await notifyAdmin(
            "No officials available",
            `Application ${app.trackingId} could not be auto-assigned.`
          );
          await recordAiLog("AUTO_ASSIGN_SKIPPED", app._id, {
            trackingId: app.trackingId,
          });
        }
      }
    }

    // 2) OFFICIAL INACTIVITY
    const assignedApps = await Application.find({
      status: "ASSIGNED",
      assignedOfficial: { $ne: null },
    });

    for (const app of assignedApps) {
      const last = app.lastUpdated || app.updatedAt || app.createdAt;
      const inactiveDays = daysBetween(last, now);
      if (inactiveDays >= cfg.inactiveDays) {
        await notifyOfficial(
          app.assignedOfficial,
          "Application Inactivity Alert",
          `Application ${app.trackingId} has no updates for ${inactiveDays} days.`,
          { applicationId: app._id }
        );

        await notifyCitizen(
          app.citizenId,
          "Delay Alert",
          `Your application ${app.trackingId} has not been updated for ${inactiveDays} days.`
        );

        await recordAiLog("INACTIVITY_ALERT", app._id, {
          trackingId: app.trackingId,
          inactiveDays,
          official: app.assignedOfficial,
        });
      }
    }

    // 3) AUTO-APPROVE
    const thresholdDays = cfg.autoApprovalDays;
    const possiblyApprovable = await Application.find({
      status: { $in: ["SUBMITTED", "ASSIGNED", "IN_PROGRESS"] },
    });

    for (const app of possiblyApprovable) {
      const ageDays = daysBetween(app.createdAt, now);
      if (ageDays >= thresholdDays) {
        app.status = "AUTO_APPROVED";
        app.lastUpdated = now;
        app.approvedAt = now;
        await app.save();

        await notifyCitizen(
          app.citizenId,
          "Auto-Approved",
          `Your application ${app.trackingId} has been auto-approved after ${thresholdDays} days.`
        );

        if (app.assignedOfficial) {
          await notifyOfficial(
            app.assignedOfficial,
            "Auto-Approval Notice",
            `Your assigned application ${app.trackingId} was auto-approved.`
          );
        }

        await recordAiLog("AUTO_APPROVE", app._id, {
          trackingId: app.trackingId,
          autoApprovalDays: thresholdDays,
        });

        // --- BLOCKCHAIN STORE HASH ---
        try {
          const { storeHashForApplication } = await import("./blockchainService.js");

          // (OPTIONAL) If you want file-based hashing, uncomment:
          // await storeHashForApplication(app._id, {
          //   filePath: "/mnt/data/585ae301-6bfc-4ac5-89e3-687b28bb3e7e.png"
          // });

          // Default metadata hashing:
          await storeHashForApplication(app._id);
          await recordAiLog("BLOCKCHAIN_HASHED", app._id, {
            trackingId: app.trackingId,
          });
        } catch (err) {
          console.log("[AI Engine] blockchainService not available:", err);
        }
      }
    }
  } catch (err) {
    console.error("[AI Engine] scanApplicationsOnce error:", err);
    await recordAiLog("ENGINE_ERROR", null, {}, err.message);
  }
};

let cronTask = null;

export const startAiEngine = (cronExpression = DEFAULT_CRON_EXPRESSION) => {
  if (cronTask) {
    console.log("[AI Engine] already running");
    return;
  }

  console.log("[AI Engine] starting with cron:", cronExpression);

  scanApplicationsOnce()
    .then(() => console.log("[AI Engine] initial scan complete"))
    .catch((e) => console.error("[AI Engine] initial scan failed", e));

  cronTask = cron.schedule(cronExpression, async () => {
    console.log("[AI Engine] scheduled scan:", new Date().toISOString());
    await scanApplicationsOnce();
  });

  cronTask.start();
};

export const stopAiEngine = () => {
  if (cronTask) {
    cronTask.stop();
    cronTask = null;
    console.log("[AI Engine] stopped");
  }
};
