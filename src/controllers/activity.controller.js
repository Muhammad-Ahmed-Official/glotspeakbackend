import { StatusCodes } from "http-status-codes";
import { DailyActivity } from "../models/dailyActivity.model.js";
import { UserStats } from "../models/userStats.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { responseMessages } from "../constant/responseMessages.js";
import { getToday, addDays } from "../utils/date.js";

const { GET_SUCCESS_MESSAGES, ADD_SUCCESS_MESSAGES, MISSING_FIELDS } = responseMessages;
const COUNTERS = { word: "wordsLearned", grammar: "grammarExercises", speech: "speechPractices" };
const MAX_DAILY_SECONDS = 4 * 60 * 60;

// Body: { seconds, type?: "word" | "grammar" | "speech" }
export const addActivity = asyncHandler(async (req, res) => {
    const { seconds, type } = req.body ?? {};

    if (!Number.isInteger(seconds) || seconds < 1 || seconds > 3600 ||
        (type !== undefined && !Object.hasOwn(COUNTERS, type))) {
        throw new ApiError(StatusCodes.BAD_REQUEST, MISSING_FIELDS);
    }

    const userId = req.user._id;
    const today = getToday(req.user.timezone);
    const yesterday = addDays(today, -1);

    await DailyActivity.updateOne(
        { userId, date: today }, 
        [{ $set: { seconds: { $min: [MAX_DAILY_SECONDS, { $add: [{ $ifNull: ["$seconds", 0] }, seconds] }] } } }],
        { upsert: true, updatePipeline: true }
    );

    await UserStats.updateOne(
        { userId },
        { $inc: type ? { [COUNTERS[type]]: 1 } : { currentStreak: 0 } },
        { upsert: true }
    );

    // Continue the streak
    await UserStats.updateOne(
        { userId, lastActiveDate: yesterday },
        { $inc: { currentStreak: 1 }, $set: { lastActiveDate: today } }
    );

    // Start a new streak (first activity, or a day was missed)
    await UserStats.updateOne(
        { userId, $or: [{ lastActiveDate: null }, { lastActiveDate: { $lt: yesterday } }] },
        { $set: { currentStreak: 1, lastActiveDate: today } }
    );

    const stats = await UserStats.findOne({ userId }).lean();
    await UserStats.updateOne({ userId }, { $max: { longestStreak: stats.currentStreak } });

    return res.status(StatusCodes.OK).send(new ApiResponse(StatusCodes.OK, ADD_SUCCESS_MESSAGES));
});


export const getWeeklyActivity = asyncHandler(async (req, res) => {
    const today = getToday(req.user.timezone);
    const dates = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

    const records = await DailyActivity.find({
        userId: req.user._id,
        date: { $gte: dates[0], $lte: today },
    }).lean();

    const secondsByDate = new Map(records.map((r) => [r.date, r.seconds]));
    const week = dates.map((date) => ({ date, seconds: secondsByDate.get(date) ?? 0 }));

    return res.status(StatusCodes.OK).send(new ApiResponse(StatusCodes.OK, GET_SUCCESS_MESSAGES, { week }));
});