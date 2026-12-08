
import type { Response } from "express";

interface ApiErrorOptions {
    statusCode?: number;
    message?: string;
    errors?: unknown;
}

export const sendError = (res: Response, {statusCode = 500, message = "Internal server error",errors,}: ApiErrorOptions) => {
    return res.status(statusCode).json({
        success: false,
        message,
        ...(errors !== undefined && { errors }),
    });
};
