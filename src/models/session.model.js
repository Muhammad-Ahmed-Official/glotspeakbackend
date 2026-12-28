import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
    userId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
        required: true, 
        index: true 
    },
    tokenHash: { 
        type: String, 
        required: true 
    },
    expiresAt: { 
        type: Date, 
        required: true, 
        expires: 0 
    }, // MongoDB khud delete karega
}, { timestamps: true });

export const Session = mongoose.model("Session", sessionSchema);