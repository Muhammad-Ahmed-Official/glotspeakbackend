import { Router } from "express";
import { requireVerified, verifyJwt } from "../middlewares/auth.middleware.js";
import { getProgress, saveLessonResult } from "../controllers/progress.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { lessonSchema } from "../validators/schemas.js";
import { limitBy } from "../middlewares/rateLimit.middleware.js";

const progressRouter = Router()

progressRouter.route("/").get(verifyJwt, requireVerified, getProgress)
progressRouter.route("/lessons/:lessonId").put(verifyJwt, requireVerified, validate(lessonSchema), limitBy("lesson", 60, (req) => req.user._id), saveLessonResult)

export default progressRouter