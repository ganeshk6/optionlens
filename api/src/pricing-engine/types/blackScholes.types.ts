export type OptionType = "CALL" | "PUT";

export interface BlackScholesInput {
    spotPrice: number;
    strikePrice: number;
    timeToExpiry: number;
    riskFreeRate: number;
    volatility: number;
    optionType: OptionType;
}

export interface BlackScholesResult {
    theoreticalPrice: number;
    d1: number;
    d2: number;
}