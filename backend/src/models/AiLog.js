import mongoose from "mongoose";

const aiLogSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      enum: [
        "AUTO_ASSIGN",
        "AUTO_ASSIGN_SKIPPED",
        "DELAY_ALERT",
        "INACTIVITY_ALERT",
        "AUTO_APPROVE",
        "BLOCKCHAIN_HASHED",
        "ENGINE_ERROR",
      ],
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
    },
    details: {
      type: String,
    },
    meta: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

aiLogSchema.index({ action: 1, createdAt: -1 });

export default mongoose.model("AiLog", aiLogSchema);


