import mongoose from "mongoose";

// One document per user: the dashboard cards read from here without counting
const userStatsSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastActiveDate: String,
    lessonsCompleted: { type: Number, default: 0 },
    wordsLearned: { type: Number, default: 0 },
    grammarExercises: { type: Number, default: 0 },
    speechPractices: { type: Number, default: 0 },
}, { timestamps: true });

export const UserStats = mongoose.model("UserStats", userStatsSchema);
