/**
 * OTP Service - generates and verifies OTP.
 * Currently sends OTP via console log (mock). Replace with Twilio/Nodemailer to send real SMS/Email.
 */

import OtpRecord from "../models/OtpRecord.js";
import crypto from "crypto";

const generateNumericOtp = (length = 6) => {
  // generate numeric OTP (string)
  let otp = "";
  for (let i = 0; i < length; i++) {
    otp += Math.floor(Math.random() * 10).toString();
  }
  return otp;
};

export const sendOtp = async ({ userId, applicationId = null, purpose = "feedback", ttlMinutes = 5 }) => {
  const code = generateNumericOtp(6);
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

  // store OTP (plain text for demo). In prod, hash the code.
  const otpRecord = await OtpRecord.create({
    userId,
    applicationId,
    code,
    expiresAt,
    purpose,
    used: false,
  });

  // Mock sending - log to console. Replace with actual SMS/email provider.
  console.log(`[OTP Service] OTP for user ${userId} (purpose: ${purpose}): ${code} — expires at ${expiresAt.toISOString()}`);

  return { ok: true, otpRecordId: otpRecord._id, expiresAt };
};

export const verifyOtpCode = async ({ userId, code, applicationId = null, purpose = "feedback" }) => {
  const now = new Date();
  const record = await OtpRecord.findOne({
    userId,
    code,
    purpose,
    used: false,
    expiresAt: { $gt: now },
    ...(applicationId ? { applicationId } : {}),
  });

  if (!record) {
    return { ok: false, message: "Invalid or expired OTP" };
  }

  record.used = true;
  await record.save();

  return { ok: true, recordId: record._id };
};
