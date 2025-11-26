import mongoose from "mongoose";

const blockSchema = new mongoose.Schema(
  {
    index: { type: Number, required: true },
    timestamp: { type: Date, required: true },
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: "Application" },
    dataHash: { type: String, required: true },      // SHA-256 of payload
    previousHash: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Block", blockSchema);
