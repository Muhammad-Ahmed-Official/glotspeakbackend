import { StatusCodes } from "http-status-codes";

export const asyncHandler = (requestHandler) => async (req, res, next) => {
    try {
        await requestHandler(req, res, next);
    } catch (error) {
        next(error); // global error handler ko do
    }
};