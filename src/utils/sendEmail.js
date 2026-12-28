import nodemailer from "nodemailer";
import { SEND_EMAIL_LINK, Verification_Email_Template, Reset_Password_OTP_Template } from "../constant/emailTemplate.js";

const getEmailConfig = () => ({
    service: "gmail",
    auth: {
        user: process.env.PORTAL_EMAIL,
        pass: process.env.PORTAL_PASSWORD,
    },
});

async function sendEmailOTP(mail, otp) { 
    const transporter = nodemailer.createTransport(getEmailConfig());
    const mailOptions = {
        from: process.env.PORTAL_EMAIL,
        to: mail, 
        subject: "OTP Verification",
        html: Verification_Email_Template.replace("{verificationCode}",otp), // html body 
    };

    try {
        await transporter.sendMail(mailOptions);
        return `OTP sent to ${mail} via email`;
    } catch (error) {
        console.error("Email error:", error.message);
        throw new Error(`Error sending email to ${mail}: ${error.message}`);
    }
}



async function sendEmailLink(mail, link) { 
    const transporter = nodemailer.createTransport(getEmailConfig());
    const mailOptions = {
        from: process.env.PORTAL_EMAIL,
        to: mail, 
        subject: "RESET PASSWORD",
        html: SEND_EMAIL_LINK(link), 
    };

    try {
        await transporter.sendMail(mailOptions);
        return `OTP sent to ${mail} via email`;
    } catch (error) {
        console.error("Email error:", error.message);
        throw new Error(`Error sending email to ${mail}: ${error.message}`);
    }
}

async function sendResetPasswordOTP(mail, otp) {
    const transporter = nodemailer.createTransport(getEmailConfig());
    const mailOptions = {
        from: process.env.PORTAL_EMAIL,
        to: mail,
        subject: "Reset your GlotSpeak password",
        html: Reset_Password_OTP_Template.replace("{verificationCode}", otp),
        text: `Your GlotSpeak password reset code is ${otp}. It expires in 10 minutes. If you did not request this, ignore this email.`,
    };

    try {
        await transporter.sendMail(mailOptions);
        return `Reset OTP sent to ${mail} via email`;
    } catch (error) {
        console.error("Email error:", error.message);
        throw new Error(`Error sending email to ${mail}: ${error.message}`);
    }
}

export { sendEmailOTP, sendEmailLink, sendResetPasswordOTP }