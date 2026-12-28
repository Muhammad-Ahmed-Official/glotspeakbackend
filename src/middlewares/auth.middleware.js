import { StatusCodes } from "http-status-codes";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import { responseMessages } from "../constant/responseMessages.js";
import { User } from "../models/user.model.js";
import { Session } from "../models/session.model.js";
const { UNAUTHORIZED_REQUEST, INVALID_TOKEN, ADMIN_ACCESS} = responseMessages

export const verifyJwt = asyncHandler(async (req, _, next) => {
    const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
    
    if (!token) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, UNAUTHORIZED_REQUEST);
    }

    let decodedToken;
    try {
        decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, { algorithms: ["HS256"] });
    } catch {
        throw new ApiError(StatusCodes.UNAUTHORIZED, INVALID_TOKEN);
    }

    if (!decodedToken.sid || !(await Session.exists({ _id: decodedToken.sid, userId: decodedToken._id }))) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, INVALID_TOKEN);
    }
    req.sessionId = decodedToken.sid;

    const user = await User.findById(decodedToken?._id).select("-password -refreshToken -otp").lean();
    if (!user) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, INVALID_TOKEN);
    }

    req.user = user;
    
    next();
});


export const requireVerified = (req, _res, next) => {
    if (!req.user?.isVerified) {
        throw new ApiError(StatusCodes.FORBIDDEN, "Please verify your email first");
    }
    next();
};