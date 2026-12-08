import type { Response, NextFunction } from "express";
import type { AuthRequest } from "../../middlewares/auth.middleware.js";
import {
    optionChainMetadataSchema,
} from "./optionChain.validation.js";
import { uploadOptionChain, getOptionChainSnapshots } from "./optionChain.service.js";
import { sendResponse } from "../../utils/ApiResponse.js";
import { sendError } from "../../utils/ApiError.js";

export const uploadOptionChainController = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try{
        if(!req.file){
            if (!req.file) {
                return sendError(res, {
                    statusCode: 400,
                    message: "Please upload a CSV file",
                });
            }
        }

        if (!req.userId) {
            return sendError(res, {
                statusCode: 401,
                message: "Authentication required",
            });
        }

        const metadataValidation = optionChainMetadataSchema.safeParse({
            underlying: req.body.underlying,
            expiry: req.body.expiry,
            spotPrice: req.body.spotPrice,
            lotSize: req.body.lotSize,
            snapshotAt: req.body.snapshotAt,
        });

        if (!metadataValidation.success) {
            return sendError(res, {
                statusCode: 400,
                message: "Invalid option chain metadata",
                errors: metadataValidation.error.issues.map(
                    (issue) => ({
                        field: issue.path.join("."),
                        message: issue.message,
                    })
                ),
            });
        }

        const result = await uploadOptionChain(
            req.file.buffer,
            metadataValidation.data,
            req.userId
        );

        return sendResponse(res, {
            statusCode: 201,
            message: "Option chain uploaded successfully",
            data: result,
        });
    }catch(error){
        next(error);
    }
}

export const getOptionChainController = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const underlying =
            typeof req.query.underlying === "string"
                ? req.query.underlying.trim()
                : undefined;

        const expiryQuery =
            typeof req.query.expiry === "string"
                ? req.query.expiry
                : undefined;

        let expiry: Date | undefined;

        if (expiryQuery) {
            const parsedExpiry = new Date(expiryQuery);

            if (Number.isNaN(parsedExpiry.getTime())) {
                return sendError(res, {
                    statusCode: 400,
                    message: "Invalid expiry date",
                });
            }

            expiry = parsedExpiry;
        }

        const snapshots = await getOptionChainSnapshots(
            req.userId!,
            underlying,
            expiry
        );

        return sendResponse(res, {
            statusCode: 200,
            message: "Option chain fetched successfully",
            data: snapshots,
        });
    } catch (error) {
        next(error);
    }
};