import { normalCDF, normalPDF } from "../black-scholes/normalDistribution.js";
import type {
    GreeksInput,
    GreeksResult,
} from "../types/greeks.types.js";

export const calculateGreeks = (
    input: GreeksInput
): GreeksResult => {
    const {
        spotPrice,
        strikePrice,
        timeToExpiry,
        riskFreeRate,
        volatility,
        optionType,
    } = input;

    if (
        !Number.isFinite(spotPrice) ||
        !Number.isFinite(strikePrice) ||
        !Number.isFinite(timeToExpiry) ||
        !Number.isFinite(riskFreeRate) ||
        !Number.isFinite(volatility) ||
        spotPrice <= 0 ||
        strikePrice <= 0 ||
        timeToExpiry <= 0 ||
        volatility <= 0
    ) {
        throw new Error("Invalid Greeks input values");
    }

    const sqrtTime = Math.sqrt(timeToExpiry);

    const d1 =
        (Math.log(spotPrice / strikePrice) +
            (riskFreeRate + (volatility ** 2) / 2) * timeToExpiry) /
        (volatility * sqrtTime);

    const d2 = d1 - volatility * sqrtTime;

    const discountFactor = Math.exp(-riskFreeRate * timeToExpiry);

    const density = normalPDF(d1);

    // Delta
    const delta =
        optionType === "CALL"
            ? normalCDF(d1)
            : normalCDF(d1) - 1;

    // Gamma
    const gamma = density / (spotPrice * volatility * sqrtTime);

    // Theta (annual value converted to calendar day)
    const thetaAnnual =
        optionType === "CALL"
            ? -(spotPrice * density * volatility) / (2 * sqrtTime) -
              riskFreeRate * strikePrice * discountFactor * normalCDF(d2)
            : -(spotPrice * density * volatility) / (2 * sqrtTime) +
              riskFreeRate * strikePrice * discountFactor * normalCDF(-d2);

    const theta = thetaAnnual / 365;

    // Vega (per 1 IV percentage point)
    const vega = (spotPrice * density * sqrtTime) / 100;

    return {
        delta,
        gamma,
        theta,
        vega,
    };
};