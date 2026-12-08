import { calculateBlackScholes } from "../black-scholes/blackScholes.js";

import type { PayoffPoint, PayoffLeg } from "../types/payoff.types.js";

export interface TheoreticalPnlLeg extends PayoffLeg {
    volatility: number;
}

export const generateTheoreticalPnlCurve = (
    legs: TheoreticalPnlLeg[],
    spotPrice: number,
    timeToExpiry: number,
    riskFreeRate = 0.065
): PayoffPoint[] => {
    if (legs.length === 0) {
        throw new Error("At least one strategy leg is required");
    }

    if (
        !Number.isFinite(spotPrice) ||
        spotPrice <= 0 ||
        !Number.isFinite(timeToExpiry) ||
        timeToExpiry <= 0
    ) {
        throw new Error("Invalid spot price or time to expiry");
    }

    const strikes = legs.map((leg) => leg.strike);

    const lowestStrike = Math.min(...strikes);
    const highestStrike = Math.max(...strikes);

    const range = Math.max(
        spotPrice * 0.1,
        highestStrike - lowestStrike
    );

    const minPrice = Math.max(
        0,
        Math.min(spotPrice, lowestStrike) - range
    );

    const maxPrice =
        Math.max(spotPrice, highestStrike) + range;

    const prices = new Set<number>();

    prices.add(minPrice);
    prices.add(maxPrice);

    for (const leg of legs) {
        if (leg.strike >= minPrice && leg.strike <= maxPrice) {
            prices.add(leg.strike);
        }
    }

    const intervals = 50;

    for (let i = 0; i <= intervals; i++) {
        prices.add(
            minPrice + ((maxPrice - minPrice) * i) / intervals
        );
    }

    return [...prices]
        .sort((a, b) => a - b)
        .map((underlyingPrice) => {
            const profitLoss = legs.reduce((total, leg) => {
                const result = calculateBlackScholes({
                    spotPrice: underlyingPrice,
                    strikePrice: leg.strike,
                    timeToExpiry,
                    riskFreeRate,
                    volatility: leg.volatility,
                    optionType: leg.optionType,
                });

                const quantity = leg.lots * leg.lotSize;
                const direction = leg.side === "BUY" ? 1 : -1;

                const legPnl =
                    (result.theoreticalPrice - leg.entryPrice) *
                    quantity *
                    direction;

                return total + legPnl;
            }, 0);

            return {
                underlyingPrice,
                profitLoss,
            };
        });
};