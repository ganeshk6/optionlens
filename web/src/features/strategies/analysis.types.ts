
import type {
    OptionType,
    PositionSide,
} from "./strategy.types";

export interface AnalysisLeg {
    optionType: OptionType;
    side: PositionSide;
    strike: number | string;
    lots: number;
    lotSize: number;
    entryPrice: number | string;
    impliedVolatility: number | null;
    delta: number | null;
    gamma: number | null;
    theta: number | null;
    vega: number | null;
}

export interface NetGreeks {
    delta: number;
    gamma: number;
    theta: number;
    vega: number;
}

export interface PayoffPoint {
    underlyingPrice: number;
    profitLoss: number;
}

export interface TheoreticalPnlPoint {
    underlyingPrice: number;
    profitLoss: number;
}

export interface StrategyAnalysisResult {
    _id: string;
    userId: number;
    strategyId?: number;
    underlying: string;
    expiry: string;
    spotPrice: number | string;
    legs: AnalysisLeg[];
    maxProfit: number | "Unlimited";
    maxLoss: number | "Unlimited";
    breakevens: number[];
    netGreeks: NetGreeks | null;
    payoffCurve: PayoffPoint[];
    theoreticalPnlCurve: TheoreticalPnlPoint[];
    calculatedAt: string;
}
