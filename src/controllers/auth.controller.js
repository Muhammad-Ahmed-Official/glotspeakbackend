import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js"; 
import { StatusCodes } from "http-status-codes";
import { sendEmailOTP, sendResetPasswordOTP } from '../utils/sendEmail.js';
import { asyncHandler } from "../utils/asyncHandler.js";
import { responseMessages } from "../constant/responseMessages.js";
import { createSession, rotateSession } from "../utils/session.js";
import { Session } from "../models/session.model.js"
const { MISSING_FIELDS, USER_EXISTS, UN_AUTHORIZED, SUCCESS_REGISTRATION, NO_USER, SUCCESS_LOGIN, INVALID_OTP, OTP_EXPIRED, EMAIL_VERIFY, SUCCESS_LOGOUT, MISSING_FIELD_EMAIL_PASSWORD, UNAUTHORIZED_REQUEST, RESET_LINK_SUCCESS, PASSWORD_CHANGE, NOT_VERIFY, MISSING_FIELD_EMAIL, RESET_OTP_SECCESS, INVALID_TOKEN, TOKEN_EXPIRED, SUCCESS_TOKEN, INVALID_DATA, NO_USER_FOUND, EMAIL_ERROR, USER_NOT_FOUND, UNAUTHORIZED, PASSWORD_RULE_MSG } = responseMessages
import { issueOtp, consumeOtp } from "../utils/otp.js";
import { securityLog, maskEmail } from "../utils/logger.js";


const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;
// 8-64 chars, upper, lower, number, special char, no spaces
const STRONG_PASSWORD = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d\s])\S{8,64}$/;

// @desc    CHECK USERNAME AVAILABILITY
// @route   GET /api/v1/auth/check-username?userName=ahmed
// @access  Public
export const checkUsername = asyncHandler(async (req, res) => {
    const raw = req.query.userName;
    if (typeof raw !== "string") {
        throw new ApiError(StatusCodes.BAD_REQUEST, "userName is required");
    }

    const userName = raw.trim().toLowerCase();

    if (!USERNAME_REGEX.test(userName)) {
        throw new ApiError(
            StatusCodes.BAD_REQUEST,
            "Username must be 3-20 characters: letters, numbers and underscore only"
        );
    }

    // Covered query: answered from the unique index, no document read
    const taken = await User.findOne({ userName })
        .select({ userName: 1, _id: 0 })
        .lean();

    return res.status(StatusCodes.OK).json({
        status: true,
        userName,
        available: !taken,
    });
});


// @desc    SIGNUP
// @route   POST /api/v1/auth/signup
// @access  Public

export const signup = asyncHandler( async (req, res) => {
    const { userName, email, password, channel } = req.body;
    if ([userName, email, password, channel].some((field) => typeof field !== "string" || field.trim() === "")) {
        throw new ApiError(StatusCodes.BAD_REQUEST, MISSING_FIELDS);
    }
    
    // Validate email format
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
        throw new ApiError(StatusCodes.BAD_REQUEST, "Please enter a valid email address");
    }

    // Validate password strength: 8+ chars, upper, lower, number, special char, no spaces
    if (!STRONG_PASSWORD.test(password)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, PASSWORD_RULE_MSG);
    }

    // Check if the user already exists (names/emails are stored lowercase)
    const isUserExist = await User.findOne({
        $or: [{ userName: userName.trim().toLowerCase() }, { email: email.trim().toLowerCase() }],
    });
    
    if (isUserExist) {
        throw new ApiError(StatusCodes.CONFLICT, USER_EXISTS);
    }
    
    // Create the user
    const user = await User.create({
        userName: userName.toLowerCase(),
        email,
        password,
        channel,
    });

    const otp = await issueOtp(user._id);
    
    // Send OTP via email
    let emailResponse;
    try {
        emailResponse = await sendEmailOTP(email, otp);
    } catch (err) {
        await User.findByIdAndDelete(user._id); // don't leave a user stuck without an OTP
        throw err;
    }
    if (!emailResponse) {
        throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR, EMAIL_ERROR);
    }
    
    const { accessToken, refreshToken } = await createSession(user._id);
        
    // Retrieve the created user without sensitive fields
    const createdUser = await User.findById(user._id).select("-password -refreshToken -otp");
    if (!createdUser) {
        throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR, NO_USER);
    }
    // Respond with success
    const options = {
        httpOnly: true,
        secure: true,
        sameSite: process.env.COOKIE_SAMESITE || "lax",
    }
        
    return res
    .status(StatusCodes.CREATED)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .send(new ApiResponse(StatusCodes.OK, 
        SUCCESS_REGISTRATION,
        {user: createdUser, accessToken, refreshToken, SUCCESS_REGISTRATION },
    ))
    
})



// @desc    RESEND-OTP
// @route   POST api/v1/user/resendOtp
// @access  Private

export const resendOtp = asyncHandler( async (req, res) => {
        const { email } = req.body;
        if (typeof email !== "string" || email.trim() === "") {
            throw new ApiError(StatusCodes.BAD_REQUEST, UN_AUTHORIZED);
        }

        // Check if the user exists
        const user = await User.findOne({ email });
        if (user && !user.isVerified) {
            try {
                await sendEmailOTP(user.email, await issueOtp(user._id));
            } catch (err) {
                req.log.error({ err }, "email_failed");
            }
        }
        return res.status(StatusCodes.OK).send(new ApiResponse(StatusCodes.OK, RESET_OTP_SECCESS));
    } 
);



// @desc    VERIFY EMAIL
// @route   POST /api/user/verifyEmail
// @access  Private

export const verifyEmail = asyncHandler(async (req, res) => {
        const { otp } = req.body || {};
        if (typeof otp !== "string") throw new ApiError(StatusCodes.BAD_REQUEST, MISSING_FIELDS);

        const user = await consumeOtp({ _id: req.user._id }, otp.trim());
        if (!user){
            securityLog(req, "otp_failed");
            throw new ApiError(StatusCodes.FORBIDDEN, INVALID_OTP);
        } 

        await User.updateOne({ _id: user._id }, { $set: { isVerified: true } });
        return res.status(StatusCodes.OK).send(new ApiResponse(StatusCodes.OK, EMAIL_VERIFY, { email: user.email, isVerified: true }));
    } 
);




// @desc    SIGNIN
// @route   POST /api/v1/auth/signin
// @access  Public

export const signin = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if ([email, password].some((field) => typeof field !== "string") || !email || !password) {
        throw new ApiError(StatusCodes.BAD_REQUEST, MISSING_FIELD_EMAIL_PASSWORD);
    }

    const user = await User.findOne({ email });

    // Same message for both cases, so nobody can find out which emails are registered
    if (!user || !(await user.isPasswordCorrect(password))) {
        securityLog(req, "login_failed", { email: maskEmail(email) });
        throw new ApiError(StatusCodes.UNAUTHORIZED, UN_AUTHORIZED);
    }

    const { accessToken, refreshToken } = await createSession(user._id);

    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.refreshToken;
    delete safeUser.otp;
    delete safeUser.expiresIn;

    const options = { httpOnly: true, secure: true, sameSite: process.env.COOKIE_SAMESITE || "lax" };

    return res
        .status(StatusCodes.OK)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", refreshToken, options)
        .send(new ApiResponse(StatusCodes.OK, SUCCESS_LOGIN, { user: safeUser, accessToken, refreshToken }));
});


// @desc    LOGOUT
// @route   POST api/v1/auth/logout
// @access  Public

export const logout = asyncHandler(async (req, res) => {    
    await Session.deleteOne({ _id: req.sessionId });

    const options = {
        httpOnly: true,
        secure: true,
        sameSite: process.env.COOKIE_SAMESITE || "lax"
    }

    res
    .status(StatusCodes.OK)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .send(new ApiResponse(StatusCodes.OK,  SUCCESS_LOGOUT, {}));
})


// @desc    FORGOT-PASSWORD-EMAIL
// @route   POST api/v1/auth/forgotPasswordEmail
// @access  Public

export const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body ?? {};
    if (typeof email !== "string" || !email.trim()) {
        throw new ApiError(StatusCodes.BAD_REQUEST, MISSING_FIELD_EMAIL);
    }

    const user = await User.findOne({ email });
    if (user?.isVerified) {
        try {
            await sendResetPasswordOTP(user.email, await issueOtp(user._id));
        } catch (err) {
            req.log.error({ err }, "email_failed");
        }
    }

    return res.status(StatusCodes.OK).send(new ApiResponse(StatusCodes.OK, RESET_LINK_SUCCESS));
});




// @desc    CHANGE-CURRENT-PASSWORD
// @route   PUT api/v1/user/resetPasswordEmail
// @access  Private

export const changeCurrentPassword = asyncHandler(async (req, res) => {
    const { email, otp, newPassword } = req.body || {};

    if ([email, otp, newPassword].some((f) => typeof f !== "string" || f.trim() === "")) {
        throw new ApiError(StatusCodes.BAD_REQUEST, MISSING_FIELDS);
    }

    if (!STRONG_PASSWORD.test(newPassword)) {
        throw new ApiError(StatusCodes.BAD_REQUEST, PASSWORD_RULE_MSG);
    }

    const user = await consumeOtp({ email: email.trim().toLowerCase(), isVerified: true }, otp.trim());
    if (!user) {
        securityLog(req, "otp_failed");
        throw new ApiError(StatusCodes.FORBIDDEN, INVALID_OTP);
    }

    user.password = newPassword;     // hashed by the pre-save hook
    await user.save({ validateBeforeSave: false });
    await Session.deleteMany({ userId: user._id });

    securityLog(req, "password_changed", { userId: user._id });

    return res.status(StatusCodes.OK).send(new ApiResponse(StatusCodes.OK, PASSWORD_CHANGE, {}));
});




export const refreshAccessToken = asyncHandler(async (req, res) => {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    const tokens = typeof token === "string" ? await rotateSession(token) : null;
    if (!tokens) throw new ApiError(StatusCodes.UNAUTHORIZED, INVALID_TOKEN);

    const options = { httpOnly: true, secure: true, sameSite: process.env.COOKIE_SAMESITE || "lax" };
    return res.status(StatusCodes.OK)
        .cookie("accessToken", tokens.accessToken, options)
        .cookie("refreshToken", tokens.refreshToken, options)
        .send(new ApiResponse(StatusCodes.OK, SUCCESS_TOKEN, tokens));
});
