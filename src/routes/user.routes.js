import { Router } from "express";
import { getCurrentUser, updateUser } from "../controllers/user.controller.js";
import { requireVerified, verifyJwt } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { updateUserSchema } from "../validators/schemas.js";

const userRouter = Router()
userRouter.route("/me")
    .get(verifyJwt, getCurrentUser)
    .patch(verifyJwt, requireVerified, validate(updateUserSchema), updateUser)

export default userRouter