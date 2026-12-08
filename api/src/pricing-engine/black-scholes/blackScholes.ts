import type {
    BlackScholesInput,
    BlackScholesResult,
} from "../types/blackScholes.types.js";

import { normalCDF } from "./normalDistribution.js";

export const calculateBlackScholes = (
    input: BlackScholesInput
): BlackScholesResult => {
    const {
        spotPrice,
        strikePrice,
        timeToExpiry,
        riskFreeRate,
        volatility,
        optionType,
    } = input;

    const numericInputs = [
        spotPrice,
        strikePrice,
        timeToExpiry,
        riskFreeRate,
        volatility,
    ];

    if (
        !numericInputs.every(Number.isFinite) ||
        spotPrice <= 0 ||
        strikePrice <= 0 ||
        timeToExpiry <= 0 ||
        volatility <= 0
    ) {
        throw new Error("Invalid Black-Scholes input values");
    }

    const sqrtTime = Math.sqrt(timeToExpiry);

    const d1 =
        (Math.log(spotPrice / strikePrice) +
            (riskFreeRate + (volatility ** 2) / 2) * timeToExpiry) /
        (volatility * sqrtTime);

    const d2 = d1 - volatility * sqrtTime;

    const discountFactor = Math.exp(-riskFreeRate * timeToExpiry);

    let theoreticalPrice: number;

    if (optionType === "CALL") {
        theoreticalPrice =
            spotPrice * normalCDF(d1) -
            strikePrice * discountFactor * normalCDF(d2);
    } else {
        theoreticalPrice =
            strikePrice * discountFactor * normalCDF(-d2) -
            spotPrice * normalCDF(-d1);
    }

    return {
        theoreticalPrice: Math.max(0, theoreticalPrice),
        d1,
        d2,
    };
};