import type {
    PayoffLeg,
    PayoffPoint,
} from "../types/payoff.types.js";

import { calculateExpiryPayoff } from "./expiryPayoff.js";

export const generatePayoffCurve = (
    legs: PayoffLeg[],
    spotPrice: number
): PayoffPoint[] => {
    if (legs.length === 0) {
        throw new Error("At least one payoff leg is required");
    }

    if (!Number.isFinite(spotPrice) || spotPrice <= 0) {
        throw new Error("Invalid spot price");
    }

    const strikes = legs.map((leg) => leg.strike);

    const lowestStrike = Math.min(...strikes);
    const highestStrike = Math.max(...strikes);

    // Extend the chart range around spot and strike prices.
    const range = Math.max(
        spotPrice * 0.1,
        highestStrike - lowestStrike
    );

    const minPrice = Math.max(
        0,
        Math.min(spotPrice, lowestStrike) - range
    );

    const maxPrice = Math.max(
        spotPrice,
        highestStrike
    ) + range;

    // Include every strike exactly because payoff slope changes there.
    const prices = new Set<number>();

    prices.add(minPrice);
    prices.add(maxPrice);

    for (const leg of legs) {
        if (leg.strike >= minPrice && leg.strike <= maxPrice) {
            prices.add(leg.strike);
        }
    }

    // Add intermediate points for smoother chart display.
    const intervals = 50;

    for (let i = 0; i <= intervals; i++) {
        const price =
            minPrice + ((maxPrice - minPrice) * i) / intervals;

        prices.add(price);
    }

    return [...prices]
        .sort((a, b) => a - b)
        .map((underlyingPrice) => ({
            underlyingPrice,
            profitLoss: calculateExpiryPayoff(
                legs,
                underlyingPrice
            ),
        }));
};