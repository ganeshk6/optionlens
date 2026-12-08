
import { env } from "../../config/env.js";

import StrategyResultSnapshot from "../strategies/strategyResult.model.js";
import { AppError } from "../../utils/AppError.js";

import type { ExplainService } from "./interfaces/explainService.interface.js";

import { mockExplainProvider } from "./providers/mock.provider.js";
import { groqExplainProvider } from "./providers/groq.provider.js";

const getExplainProvider = (): ExplainService => {
    if (env.AI_PROVIDER === "mock") {
        return mockExplainProvider;
    }

    if (env.AI_PROVIDER === "groq") {
        if (!env.GROQ_API_KEY) {
            console.warn(
                "Groq API key not configured. Using mock provider."
            );

            return mockExplainProvider;
        }

        return groqExplainProvider;
    }

    throw new AppError(
        "Unsupported AI provider configuration",
        500
    );
};

export const explainStrategy = async (
    resultId: string,
    userId: number
): Promise<string> => {
    const result = await StrategyResultSnapshot.findOne({
        _id: resultId,
        userId,
    });

    if (!result) {
        throw new AppError(
            "Strategy analysis result not found",
            404
        );
    }

    try {
        const provider = getExplainProvider();

        return await provider.explain(result);
    } catch (error) {
        console.error("Strategy Explanation Error:", error);

        if (error instanceof AppError) {
            throw error;
        }

        throw new AppError(
            "Unable to generate strategy explanation. Please try again.",
            502
        );
    }
};
