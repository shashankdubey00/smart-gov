import mongoose from "mongoose";

const otpRecordSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: false,
    },
    code: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    used: {
      type: Boolean,
      default: false,
    },
    purpose: {
      type: String,
      enum: ["feedback", "other"],
      default: "feedback",
    },
  },
  { timestamps: true }
);

export default mongoose.model("OtpRecord", otpRecordSchema);
