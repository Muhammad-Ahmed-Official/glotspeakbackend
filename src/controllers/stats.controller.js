import { StatusCodes } from "http-status-codes";
import { UserStats } from "../models/userStats.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { responseMessages } from "../constant/responseMessages.js";
import { getToday, addDays } from "../utils/date.js";

const { GET_SUCCESS_MESSAGES } = responseMessages;

export const getStats = asyncHandler(async (req, res) => {
    const stats = await UserStats.findOne({ userId: req.user._id }).lean();
    const yesterday = addDays(getToday(req.user.timezone), -1);
    const streakAlive = stats?.lastActiveDate >= yesterday;

    return res.status(StatusCodes.OK).send(new ApiResponse(StatusCodes.OK, GET_SUCCESS_MESSAGES, {
        currentStreak: streakAlive ? stats.currentStreak : 0,
        longestStreak: stats?.longestStreak ?? 0,
        lessonsCompleted: stats?.lessonsCompleted ?? 0,
        wordsLearned: stats?.wordsLearned ?? 0,
        grammarExercises: stats?.grammarExercises ?? 0,
        speechPractices: stats?.speechPractices ?? 0,
    }));
});