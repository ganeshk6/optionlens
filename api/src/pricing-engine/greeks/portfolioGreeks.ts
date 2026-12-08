import { calculateGreeks } from "./greeks.js";

import type { GreeksResult } from "../types/greeks.types.js";
import type { PayoffLeg } from "../types/payoff.types.js";

export interface PortfolioGreeksLeg extends PayoffLeg {
    volatility: number;
}

export const calculatePortfolioGreeks = (
    legs: PortfolioGreeksLeg[],
    spotPrice: number,
    timeToExpiry: number,
    riskFreeRate = 0.065
): GreeksResult => {
    if (legs.length === 0) {
        throw new Error("At least one strategy leg is required");
    }

    return legs.reduce<GreeksResult>(
        (net, leg) => {
            const greeks = calculateGreeks({
                spotPrice,
                strikePrice: leg.strike,
                timeToExpiry,
                riskFreeRate,
                volatility: leg.volatility,
                optionType: leg.optionType,
            });

            const quantity = leg.lots * leg.lotSize;
            const direction = leg.side === "BUY" ? 1 : -1;
            const multiplier = quantity * direction;

            return {
                delta: net.delta + greeks.delta * multiplier,
                gamma: net.gamma + greeks.gamma * multiplier,
                theta: net.theta + greeks.theta * multiplier,
                vega: net.vega + greeks.vega * multiplier,
            };
        },
        {
            delta: 0,
            gamma: 0,
            theta: 0,
            vega: 0,
        }
    );
};