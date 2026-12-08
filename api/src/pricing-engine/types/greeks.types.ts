import type { OptionType } from "./blackScholes.types.js";

export interface GreeksInput {
    spotPrice: number;
    strikePrice: number;
    timeToExpiry: number;
    riskFreeRate: number;
    volatility: number;
    optionType: OptionType;
}

export interface GreeksResult {
    delta: number;
    gamma: number;
    theta: number;
    vega: number;
}