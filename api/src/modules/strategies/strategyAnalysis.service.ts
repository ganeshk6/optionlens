
import { prisma } from "../../config/prisma.js";

import OptionChainSnapshot from "../option-chain/optionChain.model.js";
import StrategyResultSnapshot from "./strategyResult.model.js";

import { calculateStrategyMetrics } from "../../pricing-engine/pricingEngine.js";

import type { AnalyzeStrategyInput } from "./strategy.validation.js";
import type { PayoffLeg } from "../../pricing-engine/types/payoff.types.js";
import { AppError } from "../../utils/AppError.js";

export const analyzeStrategy = async (
    input: AnalyzeStrategyInput,
    userId: number
) => {
    // 1. Fetch option chain snapshot
    const snapshot = await OptionChainSnapshot.findOne({
        _id: input.snapshotId,
        uploadedBy: userId,
    });

    if (!snapshot) {
        throw new AppError("Option chain snapshot not found", 404);
    }

    // 2. Verify saved strategy ownership if strategyId is provided
    if (input.strategyId !== undefined) {
        const strategy = await prisma.strategy.findFirst({
            where: {
                id: input.strategyId,
                userId,
            },
        });

        if (!strategy) {
            throw new AppError("Saved strategy not found", 404);
        }
    }

    // 3. Match selected legs with option chain contracts
    const payoffLegs: PayoffLeg[] = input.legs.map((leg) => {
        const contractType =
            leg.optionType === "CALL" ? "CE" : "PE";

        const contract = snapshot.contracts.find(
            (item) =>
                item.strike === leg.strike &&
                item.type === contractType
        );

        if (!contract) {
            throw new AppError(
                `Contract not found for ${leg.optionType} at strike ${leg.strike}`,
                400
            );
        }

        return {
            optionType: leg.optionType,
            side: leg.side,
            strike: leg.strike,
            lots: leg.lots,
            lotSize: snapshot.lotSize,
            entryPrice: contract.ltp,
        };
    });

    // 4. Calculate strategy metrics
    const metrics = calculateStrategyMetrics({
        legs: payoffLegs,
        spotPrice: snapshot.spotPrice,
        expiry: snapshot.expiry,
        snapshotAt: snapshot.snapshotAt,
    });

    // 5. Save analysis result in MongoDB
    const result = await StrategyResultSnapshot.create({
        userId,

        ...(input.strategyId !== undefined && {
            strategyId: input.strategyId,
        }),

        underlying: snapshot.underlying,
        expiry: snapshot.expiry,
        spotPrice: snapshot.spotPrice,

        legs: metrics.legs.map((leg) => ({
            optionType: leg.optionType,
            side: leg.side,
            strike: leg.strike,
            lots: leg.lots,
            lotSize: leg.lotSize,
            entryPrice: leg.entryPrice,
            impliedVolatility: leg.impliedVolatility,
            delta: leg.delta,
            gamma: leg.gamma,
            theta: leg.theta,
            vega: leg.vega,
        })),

        maxProfit: metrics.maxProfit,
        maxLoss: metrics.maxLoss,
        breakevens: metrics.breakevens,
        netGreeks: metrics.netGreeks,
        payoffCurve: metrics.payoffCurve,
        theoreticalPnlCurve: metrics.theoreticalPnlCurve,

        calculatedAt: new Date(),
    });

    return result;
};
