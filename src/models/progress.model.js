import mongoose from "mongoose";
import { LEVELS } from "../constant/learning.js";

// Lesson content lives in the frontend; only the user's results are stored
const lessonEntrySchema = new mongoose.Schema({
    level: { type: String, enum: LEVELS, required: true },
    topic: { type: String, required: true, trim: true }, // e.g. "Basic Conversation"
    bestScore: { type: Number, min: 0 },
    total: { type: Number, min: 0 },
    attempts: { type: Number, default: 1, min: 1 },
    lastAttemptAt: { type: Date, default: Date.now },
}, { _id: false });

// One document per user
const lessonProgressSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    lessons: { type: Map, of: lessonEntrySchema, default: {} }, // key: lesson id, e.g. "greetings-introductions"
}, { timestamps: true });

export const LessonProgress = mongoose.model("LessonProgress", lessonProgressSchema);
