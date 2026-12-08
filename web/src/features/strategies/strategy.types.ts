
export type OptionType = "CALL" | "PUT";

export type PositionSide = "BUY" | "SELL";

export interface StrategyLegInput {
    optionType: OptionType;
    side: PositionSide;
    strike: number;
    lots: number;
}

export interface CreateStrategyPayload {
    name: string;
    description?: string;
    snapshotId: string;
    legs: StrategyLegInput[];
}

export interface StrategyAnalysisPayload {
    snapshotId: string;
    strategyId?: number;
    legs: StrategyLegInput[];
}

export interface StrategyLeg {
    id: number;
    strategyId: number;
    optionType: OptionType;
    side: PositionSide;
    strike: number | string;
    lots: number;
    entryPrice: number | string;
    createdAt: string;
}

export interface Strategy {
    id: number;
    name: string;
    description: string | null;
    userId: number;
    underlying: string;
    expiry: string;
    spotPrice: number | string;
    lotSize: number;
    legs: StrategyLeg[];
    createdAt: string;
    updatedAt: string;
}

export interface StrategyPresetLeg {
    optionType: OptionType;
    side: PositionSide;
    strikeOffset: number;
    lots: number;
}

export interface StrategyPreset {
    id: string;
    name: string;
    description: string;
    legs: StrategyPresetLeg[];
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export interface StrategyExplanation {
    resultId: string;
    explanation: string;
}