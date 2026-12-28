import crypto from "node:crypto";
import { User } from "../models/user.model.js";

const hashOtp = (otp) => crypto.createHmac("sha256", process.env.OTP_SECRET).update(otp).digest("hex");

export const issueOtp = async (userId) => {
    const otp = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
    await User.updateOne({ _id: userId }, {
        $set: { otp: hashOtp(otp), expiresIn: new Date(Date.now() + 600000), otpAttempts: 0 },
    });
    return otp;
};

export const consumeOtp = async (filter, otp) => {
    // pehle koshish gino, phir check karo
    const user = await User.findOneAndUpdate(
        { ...filter, expiresIn: { $gt: new Date() }, otpAttempts: { $lt: 5 } },
        { $inc: { otpAttempts: 1 } },
        { returnDocument: "after" }
    );
    if (!user || user.otp !== hashOtp(otp)) return null;

    // OTP sirf ek dafa chale
    const used = await User.updateOne({ _id: user._id, otp: user.otp }, { $unset: { otp: 1, expiresIn: 1 } });
    return used.modifiedCount ? user : null;
};