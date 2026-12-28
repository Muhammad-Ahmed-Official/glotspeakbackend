import { StatusCodes } from "http-status-codes";
import { LessonProgress } from "../models/progress.model.js";
import { UserStats } from "../models/userStats.model.js";
import { LEVELS } from "../constant/learning.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { responseMessages } from "../constant/responseMessages.js";

const { GET_SUCCESS_MESSAGES, UPDATE_SUCCESS_MESSAGES, MISSING_FIELDS } = responseMessages;

export const getProgress = asyncHandler(async (req, res) => {
    const progress = await LessonProgress.findOne({ userId: req.user._id }).lean();

    return res.status(StatusCodes.OK).send(new ApiResponse(StatusCodes.OK, GET_SUCCESS_MESSAGES, { lessons: progress?.lessons ?? {} }));
});



export const saveLessonResult = asyncHandler(async (req, res) => {
    const { lessonId } = req.params;
    const { level, topic, score, total } = req.body ?? {};

    // lessonId becomes part of a database field name, so restrict its characters
    const isValid =
        /^[a-z0-9-]{1,80}$/.test(lessonId) &&
        LEVELS.includes(level) &&
        typeof topic === "string" && topic.trim() &&
        Number.isInteger(score) && Number.isInteger(total) &&
        total > 0 && score >= 0 && score <= total;

    if (!isValid) {
        throw new ApiError(StatusCodes.BAD_REQUEST, MISSING_FIELDS);
    }

    const userId = req.user._id;
    const key = `lessons.${lessonId}`;

    const existing = await LessonProgress.findOne({ userId }).select("lessons").lean();
    const lessons = existing?.lessons ?? {};
    if (!Object.hasOwn(lessons, lessonId) && Object.keys(lessons).length >= 500) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Lesson limit reached");
    }

    await LessonProgress.updateOne({ userId }, { $setOnInsert: { userId } }, { upsert: true });

    // Matches only if this lesson has never been saved
    const created = await LessonProgress.updateOne(
        { userId, [key]: { $exists: false } },
        { $set: { [key]: { level, topic, total, bestScore: score, attempts: 1, lastAttemptAt: new Date() } } },
        { runValidators: true }
    );

    if (created.modifiedCount) {
        await UserStats.updateOne({ userId }, { $inc: { lessonsCompleted: 1 } }, { upsert: true });
    } else {
        await LessonProgress.updateOne(
            { userId },
            {
                $set: { [`${key}.level`]: level, [`${key}.topic`]: topic.trim(), [`${key}.total`]: total, [`${key}.lastAttemptAt`]: new Date() },
                $max: { [`${key}.bestScore`]: score },
                $inc: { [`${key}.attempts`]: 1 },
            }
        );
    }

    return res.status(StatusCodes.OK).send(new ApiResponse(StatusCodes.OK, UPDATE_SUCCESS_MESSAGES));
});