import { Router } from "express";
import { requireVerified, verifyJwt } from "../middlewares/auth.middleware.js";
import { addActivity, getWeeklyActivity } from "../controllers/activity.controller.js";
import { limitBy } from "../middlewares/rateLimit.middleware.js";

const activityRouter = Router()

activityRouter.route("/").post(verifyJwt, requireVerified, limitBy("activity", 60, (req) => req.user._id), addActivity)
activityRouter.route("/weekly").get(verifyJwt, requireVerified, getWeeklyActivity)

export default activityRouter;