
import api from "@/lib/axios";

import type {
    ApiResponse,
    CreateStrategyPayload,
    Strategy,
    StrategyAnalysisPayload,
    StrategyPreset,
    StrategyExplanation,
} from "./strategy.types";
import type { StrategyAnalysisResult } from "./analysis.types";

export const createStrategyApi = async (payload: CreateStrategyPayload): Promise<ApiResponse<Strategy>> => {
    const response = await api.post<ApiResponse<Strategy>>("/strategies",payload);

    return response.data;
};

export const getStrategiesApi = async (): Promise<ApiResponse<Strategy[]>> => {
    const response = await api.get<ApiResponse<Strategy[]>>("/strategies");

    return response.data;
};

export const getStrategyByIdApi = async (strategyId: number): Promise<ApiResponse<Strategy>> => {
    const response = await api.get<ApiResponse<Strategy>>(`/strategies/${strategyId}`);

    return response.data;
};

export const deleteStrategyApi = async (strategyId: number) => {
    const response = await api.delete<ApiResponse<null>>(`/strategies/${strategyId}`);

    return response.data;
};

export const getStrategyPresetsApi = async (): Promise<ApiResponse<StrategyPreset[]>> => {
    const response = await api.get<ApiResponse<StrategyPreset[]>>("/strategies/presets");

    return response.data;
};

export const analyzeStrategyApi = async (payload: StrategyAnalysisPayload): Promise<ApiResponse<StrategyAnalysisResult>> => {
    const response = await api.post<ApiResponse<StrategyAnalysisResult>>("/strategies/analyze",payload);

    return response.data;
};

export const getStrategyAnalysisResultsApi = async (strategyId?: number): Promise<ApiResponse<StrategyAnalysisResult[]>> => {
    const response = await api.get<ApiResponse<StrategyAnalysisResult[]>>(
        "/strategies/results",
        {
            params: strategyId ? { strategyId } : undefined,
        }
    );

    return response.data;
};


export const explainStrategyApi = async (
    resultId: string
): Promise<ApiResponse<StrategyExplanation>> => {
    const response = await api.post<ApiResponse<StrategyExplanation>>("/ai/explain",{ resultId });

    return response.data;
};
