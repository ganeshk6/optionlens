
import { ChatGroq } from "@langchain/groq";
import {
    HumanMessage,
    SystemMessage,
} from "@langchain/core/messages";

import { env } from "../../../config/env.js";

import type { ExplainService } from "../interfaces/explainService.interface.js";
import type { IStrategyResultSnapshot } from "../../strategies/strategyResult.model.js";

import { strategyExplanationSystemPrompt } from "../prompts/strategyExplanation.prompt.js";

class GroqExplainProvider implements ExplainService {
    async explain(
        result: IStrategyResultSnapshot
    ): Promise<string> {
        if (!env.GROQ_API_KEY) {
            throw new Error("Groq API key is not configured.");
        }

        const model = new ChatGroq({
            apiKey: env.GROQ_API_KEY,
            model: env.GROQ_MODEL,
            temperature: 0.2,
            maxTokens: 1200,
        });

        const strategyData = {
            underlying: result.underlying,
            spotPrice: result.spotPrice,
            expiry: result.expiry,

            legs: result.legs.map((leg) => ({
                optionType: leg.optionType,
                side: leg.side,
                strike: leg.strike,
                lots: leg.lots,
                lotSize: leg.lotSize,
                entryPrice: leg.entryPrice,
            })),

            maxProfit: result.maxProfit,
            maxLoss: result.maxLoss,
            breakevens: result.breakevens,

            portfolioGreeks: {
                theta: result.netGreeks?.theta ?? null,
                vega: result.netGreeks?.vega ?? null,
            },

            calculatedAt: result.calculatedAt,
        };

        try {
            const response = await model.invoke([
                new SystemMessage(
                    strategyExplanationSystemPrompt
                ),
                new HumanMessage(
                    `Explain this options strategy using only the following saved analysis data.

Important:
- portfolioGreeks contains the net Greeks for the entire position.
- Use portfolioGreeks for time decay and volatility explanations.
- Do not calculate or infer missing Greeks.
- Do not interpret Greek values as daily currency amounts or percentages.

Saved analysis data:

${JSON.stringify(strategyData, null, 2)}`
                ),
            ]);

            if (
                typeof response.content !== "string" ||
                !response.content.trim()
            ) {
                throw new Error(
                    "Groq returned an empty explanation."
                );
            }

            return response.content.trim();
        } catch (error) {
            console.error("Groq Provider Error:", error);
            throw error;
        }
    }
}

export const groqExplainProvider = new GroqExplainProvider();
