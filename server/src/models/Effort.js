import mongoose from "mongoose";

const effortSchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    category: {
      type: String,
      required: true,
      enum: ["Easy", "Hard", "Extraordinary"],
      index: true,
    },
    durationMinutes: {
      type: Number,
      default: 0,
      min: 0,
      max: 1440,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

effortSchema.index({ date: -1, createdAt: -1 });

export default mongoose.model("Effort", effortSchema);
