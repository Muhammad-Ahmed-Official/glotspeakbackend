import "./config/env.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { StatusCodes } from "http-status-codes";
import authRouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js";
import progressRouter from "./routes/progress.routes.js";
import activityRouter from "./routes/activity.routes.js";
import statsRouter from "./routes/stats.routes.js";
import { ensureDB } from "./db/index.js";
import crypto from "node:crypto";
import pinoHttp from "pino-http";
import { logger, securityLog } from "./utils/logger.js";

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(pinoHttp({
  logger,
  genReqId: () => crypto.randomUUID(),
  serializers: {
    req: (r) => ({ id: r.id, method: r.method, url: r.url }),
    res: (r) => ({ statusCode: r.statusCode }),
  },
}));

// 1. Security headers sab se pehle
app.use(helmet());
app.use((req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

// 2. CORS
app.use(cors({
  origin: [process.env.ALLOWED_ORIGIN_1],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// 3. Origin check, body padhne se pehle
app.use((req, res, next) => {
  const safe = ["GET", "HEAD", "OPTIONS"].includes(req.method);
  const origin = req.get("origin");
  if (!safe && origin && origin !== process.env.ALLOWED_ORIGIN_1) {
    securityLog(req, "origin_blocked", { origin });
    return res.status(StatusCodes.FORBIDDEN).json({ status: false, message: "Forbidden origin" });
  }
  next();
});

app.use(express.json({ limit: "16kb" }));
app.use(cookieParser());

// 4. DB connection
app.use(async (req, res, next) => {
  await ensureDB();
  next();
});

app.use("/api/v1/auth", authRouter)
app.use("/api/v1/user", userRouter)
app.use("/api/v1/progress", progressRouter)
app.use("/api/v1/activity", activityRouter)
app.use("/api/v1/stats", statsRouter)


// Handle Undefined Routes
app.use((req, res) => {
  res.status(StatusCodes.NOT_FOUND).json({ status: false, message: "Route not found" });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  let code = err.statusCode || err.status || 500;
  let message = err.message;

  if (err.type === "entity.parse.failed") message = "Invalid JSON format in request body";
  else if (err.type === "entity.too.large") message = "Request body is too large";
  else if (err.code === 11000) { code = 409; message = "Already exists"; }
  else if (err.name === "ValidationError" || err.name === "CastError") { code = 400; message = "Invalid data"; }

  if (code >= 500) {
    req.log.error({ err }, "unhandled_error");
    message = "Something went wrong";
  }
  res.status(code).json({ status: false, message, requestId: req.id });
});

// requestId se faida: user ye ID bataye to aap log mein wohi error dhoond lete hain.

export { app };
export default app;