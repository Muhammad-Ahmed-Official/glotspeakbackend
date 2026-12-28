import mongoose from "mongoose";

// One document per user per day (drives the weekly chart)
const dailyActivitySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // user's local day
    seconds: { type: Number, default: 0, min: 0 },
}, { timestamps: true });

dailyActivitySchema.index({ userId: 1, date: 1 }, { unique: true });

export const DailyActivity = mongoose.model("DailyActivity", dailyActivitySchema);
