import type { OptionType } from "./blackScholes.types.js";

export interface IVSolverInput {
    spotPrice: number;
    strikePrice: number;
    timeToExpiry: number;
    riskFreeRate: number;
    marketPrice: number;
    optionType: OptionType;
}

export interface IVSolverResult {
    impliedVolatility: number | null;
    converged: boolean;
    iterations: number;
}