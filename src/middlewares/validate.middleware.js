import { ApiError } from "../utils/ApiError.js";

export const validate = (schema) => (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
        const { path, message } = result.error.issues[0];
        throw new ApiError(400, `${path.join(".") || "body"}: ${message}`);
    }
    req.body = result.data; // sirf saaf data aage jata hai
    next();
};