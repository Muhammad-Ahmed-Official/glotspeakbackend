import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { Session } from "../models/session.model.js";
import { logger } from "./logger.js";

const hash = (t) => crypto.createHash("sha256").update(t).digest("hex");
const expiryOf = (t) => new Date(jwt.decode(t).exp * 1000);

const signTokens = (userId, sid) => ({
    accessToken: jwt.sign({ _id: userId, sid }, process.env.ACCESS_TOKEN_SECRET,
        { algorithm: "HS256", expiresIn: process.env.ACCESS_TOKEN_EXPIRY }),
    refreshToken: jwt.sign({ _id: userId, sid, jti: crypto.randomUUID() }, process.env.REFRESH_TOKEN_SECRET,
        { algorithm: "HS256", expiresIn: process.env.REFRESH_TOKEN_EXPIRY }),
});

export const createSession = async (userId) => {
    const sid = new mongoose.Types.ObjectId();
    const tokens = signTokens(userId, sid);
    await Session.create({ _id: sid, userId, tokenHash: hash(tokens.refreshToken), expiresAt: expiryOf(tokens.refreshToken) });
    return tokens;
};

export const rotateSession = async (oldToken) => {
    let payload;
    try {
        payload = jwt.verify(oldToken, process.env.REFRESH_TOKEN_SECRET, { algorithms: ["HS256"] });
    } catch {
        return null;
    }
    if (!payload.sid) return null;

    const tokens = signTokens(payload._id, payload.sid);
    const updated = await Session.findOneAndUpdate(
        { _id: payload.sid, tokenHash: hash(oldToken) },
        { tokenHash: hash(tokens.refreshToken), expiresAt: expiryOf(tokens.refreshToken) }
    );
    if (!updated) {
        const { deletedCount } = await Session.deleteOne({ _id: payload.sid });
        if (deletedCount) logger.warn({ event: "refresh_reuse", userId: payload._id, sid: payload.sid });
        return null;
    }

    return tokens;
};