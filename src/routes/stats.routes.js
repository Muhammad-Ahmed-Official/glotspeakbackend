import { Router } from "express";
import { requireVerified, verifyJwt } from "../middlewares/auth.middleware.js";
import { getStats } from "../controllers/stats.controller.js";

const statsRouter = Router()

statsRouter.route("/").get(verifyJwt, requireVerified, getStats)

export default statsRouter;