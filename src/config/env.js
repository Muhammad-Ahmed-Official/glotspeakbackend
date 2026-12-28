import { z } from "zod";

const secret = z.string().min(32);
const required = z.string().min(1);

const result = z.object({
    MONGO_URI: required,
    ACCESS_TOKEN_SECRET: secret,
    REFRESH_TOKEN_SECRET: secret,
    OTP_SECRET: secret,
    ACCESS_TOKEN_EXPIRY: required,
    REFRESH_TOKEN_EXPIRY: required,
    PORTAL_EMAIL: required,
    PORTAL_PASSWORD: required,
    ALLOWED_ORIGIN_1: z.url(),
}).safeParse(process.env);

if (!result.success) {
    const names = result.error.issues.map((i) => i.path.join(".")).join(", ");
    throw new Error(`Missing or weak env variables: ${names}`); // sirf naam, value kabhi nahi
}