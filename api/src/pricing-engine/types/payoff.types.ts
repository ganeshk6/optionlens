import type { OptionType } from "./blackScholes.types.js";

export type PositionSide = "BUY" | "SELL";

export interface PayoffLeg {
    optionType: OptionType;
    side: PositionSide;
    strike: number;
    lots: number;
    lotSize: number;
    entryPrice: number;
}

export interface PayoffInput {
    legs: PayoffLeg[];
    spotPrice: number;
}

export interface PayoffPoint {
    underlyingPrice: number;
    profitLoss: number;
}

export interface PayoffResult {
    maxProfit: number | "Unlimited";
    maxLoss: number | "Unlimited";
    breakevens: number[];
    payoffCurve: PayoffPoint[];
}