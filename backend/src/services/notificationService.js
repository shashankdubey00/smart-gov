/**
 * Basic notification service used by AI engine.
 * Currently logs notifications and returns a standard object.
 * Replace sendEmail/sendSMS/sendSocket with real integrations (Twilio, Nodemailer, Socket.io).
 */

const log = (...args) => console.log("[NotificationService]", ...args);

export const notifyOfficial = async (officialId, subject, message, extra = {}) => {
  // TODO: integrate real email/SMS/WebSocket
  log(`Notify Official ${officialId}: ${subject} — ${message}`, extra);
  return { ok: true, to: officialId, subject, message };
};

export const notifyCitizen = async (citizenId, subject, message, extra = {}) => {
  log(`Notify Citizen ${citizenId}: ${subject} — ${message}`, extra);
  return { ok: true, to: citizenId, subject, message };
};

export const notifyAdmin = async (subject, message, extra = {}) => {
  log(`Notify Admin: ${subject} — ${message}`, extra);
  return { ok: true, to: "admin", subject, message };
};
