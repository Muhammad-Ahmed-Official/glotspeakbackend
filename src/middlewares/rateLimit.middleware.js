import { RateLimit } from "../models/rateLimit.model.js";
import { ApiError } from "../utils/ApiError.js";
import { securityLog } from "../utils/logger.js";

export const byIp = (req) => req.ip;
export const byEmail = (req) => String(req.body?.email ?? "").trim().toLowerCase();

export const limitBy = (name, max, key) => async (req, _res, next) => {
    const windowMs = 15 * 60 * 1000; // 15 minute
    const bucket = Math.floor(Date.now() / windowMs);  // Waqt ko 15-15 minute ke dabbon mein baanta hai: 2:00–2:15 ek dabba, 2:15–2:30 doosra.
    const record = await RateLimit.findOneAndUpdate(
        { _id: `${name}:${key(req)}:${bucket}` },  // "resend-email:ali@mail.com:1963000"
        { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((bucket + 1) * windowMs) } },  // $setOnInsert: expiry sirf banate waqt likho
        { upsert: true, returnDocument: "after" }  //  upsert: true: record nahi hai to bana do
    );
    if (record.count > max) {
        securityLog(req, "rate_limited", { limit: name });
        throw new ApiError(429, "Too many attempts, try again later");
    }
    next();
};

