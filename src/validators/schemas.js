import { z } from "zod";
import { LEVELS } from "../constant/learning.js";

const email = z.string().trim().toLowerCase().pipe(z.email().max(254));
const userName = z.string().trim().toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, "3-20 characters: letters, numbers, underscore");
const password = z.string().min(1).max(64);
const otp = z.string().trim().regex(/^\d{6}$/, "OTP must be 6 digits");
const channel = z.string().trim().toLowerCase().pipe(z.enum(
    ["youtube", "instagram", "social_media", "google", "friends", "advertisement", "other"]));

export const signupSchema = z.object({ userName, email, password, channel });
export const signinSchema = z.object({ email, password });
export const emailSchema = z.object({ email });
export const otpSchema = z.object({ otp });
export const resetSchema = z.object({ email, otp, newPassword: password });

export const updateUserSchema = z.object({
    userName,
    learningLevel: z.enum(["Beginner", "Intermediate", "Advanced"]),
    learningLang: z.string().trim().regex(/^[\p{L} ()-]{2,40}$/u, "Invalid language"),
    timezone: z.string().max(64),
}).partial();

export const lessonSchema = z.object({
    level: z.enum(LEVELS),
    topic: z.string().trim().min(1).max(100),
    score: z.number().int().min(0).max(1000),
    total: z.number().int().min(1).max(1000),
});
// z.object extra fields khud phenk deta hai, yaani isVerified: true bhejne ka koi faida nahi.