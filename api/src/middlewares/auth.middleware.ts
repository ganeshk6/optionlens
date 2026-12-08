import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import { sendError } from "../utils/ApiError.js";

interface JwtPayload {
    userId: number;
}

export interface AuthRequest extends Request {
    userId?: number;
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
    try{
        const token = req.cookies?.token;

        if(!token) {
            return sendError(res, {
                statusCode: 401,
                message: "Token is missing",
            });
        }

        if(!env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing");
        }

        const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

        req.userId = decoded.userId;

        next();
    }catch(error) {
        return sendError(res, {
            statusCode: 401,
            message: "Invalid or expired token",
        });
    }
}