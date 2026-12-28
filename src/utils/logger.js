import pino from "pino";

export const logger = pino({
    redact: {
        paths: ["req.headers.authorization", "req.headers.cookie", 'res.headers["set-cookie"]'],
        censor: "[REDACTED]",
    },
});

export const maskEmail = (email) => String(email).replace(/^(.{2}).*(@.*)$/, "$1***$2");

export const securityLog = (req, event, data = {}) =>
    logger.warn({ event, requestId: req.id, ip: req.ip, ...data });
// redact zaroori hai, warna tokens aur cookies logs mein chale jayenge.