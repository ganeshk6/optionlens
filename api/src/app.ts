import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";

import { env } from "./config/env.js";

import authRoutes from "./modules/auth/auth.routes.js";
import optionChainRoutes from "./modules/option-chain/optionChain.routes.js";
import strategyRoutes from "./modules/strategies/strategy.routes.js";
import aiRoutes from "./modules/ai/ai.routes.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";

const app = express();

app.use(helmet());
app.use(cors({
    origin: env.CLIENT_URL,
    credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

app.use(morgan(env.isDevelopment ? "dev" : "combined"));

app.use("/api/auth", authRoutes);
app.use("/api/option-chain", optionChainRoutes);
app.use("/api/strategies", strategyRoutes);
app.use("/api/ai", aiRoutes);

app.get("/api/health", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "OptionLens API is running",
    });
});

app.use(errorMiddleware);


export default app;