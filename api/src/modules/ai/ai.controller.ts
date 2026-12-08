
import type { Response, NextFunction } from "express";
import type { AuthRequest } from "../../middlewares/auth.middleware.js";

import { sendResponse } from "../../utils/ApiResponse.js";
import { sendError } from "../../utils/ApiError.js";

import { explainStrategy } from "./ai.service.js";

export const explainStrategyController = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        if (!req.userId) {
            return sendError(res, {
                statusCode: 401,
                message: "Authentication required",
            });
        }

        const { resultId } = req.body ?? {};

        if (
            typeof resultId !== "string" ||
            !/^[a-f\d]{24}$/i.test(resultId)
        ) {
            return sendError(res, {
                statusCode: 400,
                message: "Valid analysis result ID is required",
            });
        }

        const explanation = await explainStrategy(
            resultId,
            req.userId
        );

        return sendResponse(res, {
            statusCode: 200,
            message: "Strategy explanation generated successfully",
            data: {
                resultId,
                explanation,
            },
        });
    } catch (error) {
        next(error);
    }
};
