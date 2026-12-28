import { Router } from "express";
import {checkUsername, changeCurrentPassword, forgotPassword, logout, refreshAccessToken, resendOtp, signin, signup, verifyEmail } from "../controllers/auth.controller.js";
import { verifyJwt } from "../middlewares/auth.middleware.js";
import { byEmail, byIp, limitBy } from "../middlewares/rateLimit.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { emailSchema, otpSchema, resetSchema, signinSchema, signupSchema } from "../validators/schemas.js";

const authRouter = Router();
authRouter.route("/check-username").get(checkUsername);
authRouter.route("/logout").post(verifyJwt, logout);
authRouter.route("/signup").post(limitBy("signup", 10, byIp), validate(signupSchema), signup);
authRouter.route("/signin").post(limitBy("signin-ip", 30, byIp), limitBy("signin-email", 10, byEmail), validate(signinSchema), signin);
authRouter.route("/verify-email").post(verifyJwt, limitBy("verify", 10, (req) => req.user._id), validate(otpSchema), verifyEmail);
authRouter.route("/resend-otp").post(limitBy("resend-ip", 10, byIp), limitBy("resend-email", 3, byEmail), validate(emailSchema), resendOtp);
authRouter.route("/forgot-password").post(limitBy("forgot-ip", 10, byIp), limitBy("forgot-email", 3, byEmail), validate(emailSchema), forgotPassword);
authRouter.route("/change-password").post(limitBy("change-ip", 10, byIp), limitBy("change-email", 5, byEmail), validate(resetSchema), changeCurrentPassword);
authRouter.route("/refresh-token").post(limitBy("refresh", 60, byIp), refreshAccessToken);

export default authRouter;