import { StatusCodes } from "http-status-codes";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { responseMessages } from "../constant/responseMessages.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const { NO_USER, NO_DATA_FOUND, GET_SUCCESS_MESSAGES, UPDATE_SUCCESS_MESSAGES, USER_NAME_EXISTS } = responseMessages;
const ALLOWED_UPDATES = ["userName", "learningLevel", "learningLang", "timezone"];

// @route   GET /api/v1/user/me
// @access  Logged-in user
export const getCurrentUser = asyncHandler(async (req, res) => {
    // verifyJwt already loaded the user without password, refreshToken and otp
    return res.status(StatusCodes.OK).send(new ApiResponse(StatusCodes.OK, GET_SUCCESS_MESSAGES, req.user));
});


// @route   PATCH /api/v1/user/me
// @access  Logged-in user
export const updateUser = asyncHandler(async (req, res) => {
    const updates = Object.fromEntries(
        Object.entries(req.body ?? {}).filter(([key]) => ALLOWED_UPDATES.includes(key))
    );

    if (Object.keys(updates).length === 0) {
        throw new ApiError(StatusCodes.BAD_REQUEST, NO_DATA_FOUND);
    }

    let user;
    try {
        user = await User.findByIdAndUpdate(req.user._id,
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        ).select("-password -refreshToken -otp");
    } catch (error) {
        if (error.code === 11000) {
            throw new ApiError(StatusCodes.CONFLICT, USER_NAME_EXISTS);
        }
        throw error;
    }

    if (!user) {
        throw new ApiError(StatusCodes.NOT_FOUND, NO_USER);
    }

    return res.status(StatusCodes.OK).send(new ApiResponse(StatusCodes.OK, UPDATE_SUCCESS_MESSAGES, user ));
});