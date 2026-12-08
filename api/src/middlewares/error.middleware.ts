import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";

import { sendError } from "../utils/ApiError.js";
import { AppError } from "../utils/AppError.js";

export const errorMiddleware = (
    error: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction
) => {
    console.error("API Error:", error);

    if (error instanceof AppError) {
        return sendError(res, {
            statusCode: error.statusCode,
            message: error.message,
        });
    }

    if (error instanceof mongoose.Error.ValidationError) {
        return sendError(res, {
            statusCode: 400,
            message: "Database validation failed",
            errors: error.message,
        });
    }

    if (error instanceof mongoose.Error.CastError) {
        return sendError(res, {
            statusCode: 400,
            message: "Invalid resource ID",
        });
    }

    if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
    ) {
        return sendError(res, {
            statusCode: 409,
            message: "Duplicate record already exists",
        });
    }

    return sendError(res, {
        statusCode: 500,
        message: "Internal server error",
    });
};