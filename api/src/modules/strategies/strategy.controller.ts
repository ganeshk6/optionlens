
import type { Response, NextFunction } from "express";
import type { AuthRequest } from "../../middlewares/auth.middleware.js";
import { createStrategySchema } from "./strategy.validation.js";
import { createStrategy, getStrategies, getStrategyById, deleteStrategy, getStrategyPresets } from "./strategy.service.js";
import { sendResponse } from "../../utils/ApiResponse.js";
import { sendError } from "../../utils/ApiError.js";
import { analyzeStrategySchema } from "./strategy.validation.js";
import { analyzeStrategy } from "./strategyAnalysis.service.js";
import { getStrategyAnalysisResults } from "./strategyResult.service.js";

export const createStrategyController = async (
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

        const validation = createStrategySchema.safeParse(req.body);

        if (!validation.success) {
            return sendError(res, {
                statusCode: 400,
                message: "Invalid strategy data",
                errors: validation.error.issues.map((issue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                })),
            });
        }

        const strategy = await createStrategy(
            validation.data,
            req.userId
        );

        return sendResponse(res, {
            statusCode: 201,
            message: "Strategy created successfully",
            data: strategy,
        });
    } catch (error) {
        next(error);
    }
};

export const getStrategiesController = async (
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

        const strategies = await getStrategies(req.userId);

        return sendResponse(res, {
            statusCode: 200,
            message: "Strategies fetched successfully",
            data: strategies,
        });
    } catch (error) {
        next(error);
    }
};

export const getStrategyByIdController = async (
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

        const strategyId = Number(req.params.id);

        if (!Number.isInteger(strategyId) || strategyId <= 0) {
            return sendError(res, {
                statusCode: 400,
                message: "Invalid strategy ID",
            });
        }

        const strategy = await getStrategyById(
            strategyId,
            req.userId
        );

        return sendResponse(res, {
            statusCode: 200,
            message: "Strategy fetched successfully",
            data: strategy,
        });
    } catch (error) {
        next(error);
    }
};

export const deleteStrategyController = async (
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

        const strategyId = Number(req.params.id);

        if (!Number.isInteger(strategyId) || strategyId <= 0) {
            return sendError(res, {
                statusCode: 400,
                message: "Invalid strategy ID",
            });
        }

        await deleteStrategy(strategyId, req.userId);

        return sendResponse(res, {
            statusCode: 200,
            message: "Strategy deleted successfully",
        });
    } catch (error) {
        next(error);
    }
};

export const getStrategyPresetsController = (
    _req: AuthRequest,
    res: Response
) => {
    const presets = getStrategyPresets();

    return sendResponse(res, {
        statusCode: 200,
        message: "Strategy presets fetched successfully",
        data: presets,
    });
};

export const analyzeStrategyController = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const validation = analyzeStrategySchema.safeParse(req.body);

        if (!validation.success) {
            return sendError(res, {
                statusCode: 400,
                message: "Invalid strategy analysis data",
                errors: validation.error.flatten(),
            });
        }

        const result = await analyzeStrategy(
            validation.data,
            req.userId!
        );

        return sendResponse(res, {
            statusCode: 201,
            message: "Strategy analyzed successfully",
            data: result,
        });
    } catch (error) {
        next(error);
    }
};

export const getStrategyAnalysisResultsController = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const strategyId = req.query.strategyId
            ? Number(req.query.strategyId)
            : undefined;

        if (
            strategyId !== undefined &&
            (!Number.isInteger(strategyId) || strategyId <= 0)
        ) {
            return sendError(res, {
                statusCode: 400,
                message: "Invalid strategy ID",
            });
        }

        const results = await getStrategyAnalysisResults(
            req.userId!,
            strategyId
        );

        return sendResponse(res, {
            statusCode: 200,
            message: "Strategy analysis results fetched successfully",
            data: results,
        });
    } catch (error) {
        next(error);
    }
};