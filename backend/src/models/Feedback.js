import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true,
    },
    comment: {
      type: String,
      default: "",
    },
    otpVerified: {
      type: Boolean,
      default: false,
    },
    sentimentScore: {
      type: Number,
      default: 0, // rule-based scoring
    },
  },
  { timestamps: true }
);

export default mongoose.model("Feedback", feedbackSchema);
