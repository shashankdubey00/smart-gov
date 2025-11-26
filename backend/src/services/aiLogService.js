import AiLog from "../models/AiLog.js";

export const recordAiLog = async (action, applicationId = null, meta = {}, details = "") => {
  try {
    await AiLog.create({
      action,
      applicationId,
      meta,
      details,
    });
  } catch (err) {
    console.error("[AI Log] failed to record log", action, err.message);
  }
};

export const listAiLogs = async (limit = 50) => {
  return AiLog.find({})
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};


