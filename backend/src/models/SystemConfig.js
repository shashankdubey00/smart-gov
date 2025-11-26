import mongoose from "mongoose";

const systemConfigSchema = new mongoose.Schema(
  {
    autoApprovalDays: {
      type: Number,
      default: 30, // default auto-approve after 30 days
    },
  },
  { timestamps: true }
);

export default mongoose.model("SystemConfig", systemConfigSchema);
