import { calculateBlackScholes } from "../black-scholes/blackScholes.js";
import type {
    IVSolverInput,
    IVSolverResult,
} from "../types/ivSolver.types.js";

export const calculateImpliedVolatility = (
    input: IVSolverInput
): IVSolverResult => {
    const {
        spotPrice,
        strikePrice,
        timeToExpiry,
        riskFreeRate,
        marketPrice,
        optionType,
    } = input;

    const invalidResult: IVSolverResult = {
        impliedVolatility: null,
        converged: false,
        iterations: 0,
    };

    if (
        !Number.isFinite(spotPrice) ||
        !Number.isFinite(strikePrice) ||
        !Number.isFinite(timeToExpiry) ||
        !Number.isFinite(riskFreeRate) ||
        !Number.isFinite(marketPrice) ||
        spotPrice <= 0 ||
        strikePrice <= 0 ||
        timeToExpiry <= 0 ||
        marketPrice < 0
    ) {
        return invalidResult;
    }

    const discountedStrike =
        strikePrice * Math.exp(-riskFreeRate * timeToExpiry);

    const intrinsicLowerBound =
        optionType === "CALL"
            ? Math.max(0, spotPrice - discountedStrike)
            : Math.max(0, discountedStrike - spotPrice);

    if (marketPrice < intrinsicLowerBound - 1e-8) {
        return invalidResult;
    }

    let low = 0.0001;
    let high = 5;
    const tolerance = 1e-7;
    const maxIterations = 200;

    const calculatePrice = (volatility: number): number => {
        return calculateBlackScholes({
            spotPrice,
            strikePrice,
            timeToExpiry,
            riskFreeRate,
            volatility,
            optionType,
        }).theoreticalPrice;
    };

    if (calculatePrice(high) < marketPrice - tolerance) {
        return invalidResult;
    }

    for (let iteration = 1; iteration <= maxIterations; iteration++) {
        const mid = (low + high) / 2;
        const theoreticalPrice = calculatePrice(mid);

        if (Math.abs(theoreticalPrice - marketPrice) < tolerance) {
            return {
                impliedVolatility: mid,
                converged: true,
                iterations: iteration,
            };
        }

        if (theoreticalPrice > marketPrice) {
            high = mid;
        } else {
            low = mid;
        }
    }

    return {
        ...invalidResult,
        iterations: maxIterations,
    };
};