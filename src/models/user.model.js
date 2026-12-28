import mongoose from "mongoose";
import bcrypt from "bcrypt";

const REFERRAL_SOURCES = [
    'youtube',
    'instagram',
    'social_media',
    'google',
    'friends',
    'advertisement',
    'other'
];

const userSchema = new mongoose.Schema({
    userName: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    password: {
        type: String,
        required: true,
    },
    channel: {
        type: String,
        trim: true,
        lowercase: true,
        required: true,
        enum: REFERRAL_SOURCES,
    },
    otp: {
        type: String,
    },
    otpAttempts: { 
        type: Number, 
        default: 0 
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    expiresIn: {
        type: Date
    },
    learningLevel: {
        type: String,
        enum: ["Beginner", "Intermediate", "Advanced"],
        default: "Beginner"
    },
    learningLang: {
        type: String,
        default: "English",
    },
    timezone: {
        type: String,
        default: "UTC", // IANA name, e.g. "Asia/Karachi"
        validate: {
            validator: (tz) => {
                try {
                    new Intl.DateTimeFormat("en-US", { timeZone: tz });
                    return true;
                } catch {
                    return false;
                }
            },
            message: "Invalid timezone",
        },
    }
}, {timestamps: true}
)


// Method for bcrypt password
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});


//Method for compare password
userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
}

export const User = mongoose.model("User", userSchema);