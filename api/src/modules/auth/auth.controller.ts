import type { Request, Response } from "express";
import type { AuthRequest } from "../../middlewares/auth.middleware.js";

import { prisma } from "../../config/prisma.js";
import { signup, login } from "./auth.service.js";
import { signupSchema, loginSchema } from "./auth.validation.js";
import { env } from "../../config/env.js";
import { sendResponse } from "../../utils/ApiResponse.js";
import { sendError } from "../../utils/ApiError.js";

const cookieOptions = {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: "strict" as const,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
};

export const signupController = async (req: Request, res: Response) => {
    try{
        const validation = signupSchema.safeParse(req.body);

        if (!validation.success) {
            return sendError(res, {
                statusCode: 400,
                message: "Validation failed",
                errors: validation.error.flatten().fieldErrors,
            });
        }

        const { user, token } = await signup(validation.data);

        res.cookie("token", token, cookieOptions);

        return sendResponse(res, {
            statusCode: 201,
            message: "User registered successfully",
            data: { user },
        });
    }catch(error) {
        const message = error instanceof Error ? error.message : "Signup failed";

        const statusCode = message === "Email is already registered" ? 409 : 500;

        return sendError(res, {
            statusCode,
            message,
        });
    }
}

export const loginController = async (req: Request, res: Response) => {
    try{
        const validation = loginSchema.safeParse(req.body);
        
        if (!validation.success) {
            return sendError(res, {
                statusCode: 400,
                message: "Validation failed",
                errors: validation.error.flatten().fieldErrors,
            });
        }

        const { user, token } = await login(validation.data);

        res.cookie("token", token, cookieOptions);

        return sendResponse(res, {
            statusCode: 200,
            message: "User logged in successfully",
            data: { user },
        });
    }catch(error){
        const message = error instanceof Error ? error.message : "Login failed";

        const statusCode = message === "Invalid email or password" ? 401 : 500;

        return sendError(res, {
            statusCode,
            message,
        });
    }
}

export const getMeController = async (req: AuthRequest, res: Response) => {
    try{
        if (!req.userId) {
            return sendError(res, {
                statusCode: 401,
                message: "Authentication required",
            });
        }
        const user = await prisma.user.findUnique({
            where: {
                id: req.userId,
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
            },
        });

        if(!user){
            return sendError(res, {
                statusCode: 404,
                message: "User not found",
            });
        }

        return sendResponse(res, {
            statusCode: 200,
            message: "User fetched successfully",
            data: { user },
        });
    }catch(error){
        return sendError(res, {
            statusCode: 500,
            message: "Failed to fetch user"
        });
    }
};

export const logoutController = (req: Request, res: Response) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: env.isProduction,
        sameSite: "strict",
        path: "/",
    })
    return sendResponse(res, {
        message: "Logged out successfully",
    });
}