
import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

import {
    createStrategyApi,
    getStrategiesApi,
    getStrategyByIdApi,
    deleteStrategyApi,
    getStrategyPresetsApi,
    analyzeStrategyApi,
    getStrategyAnalysisResultsApi,
    explainStrategyApi,
} from "./strategy.api";

import type {
    ApiResponse,
    CreateStrategyPayload,
    StrategyAnalysisPayload,
    StrategyExplanation,
} from "./strategy.types";

import type {
    StrategyAnalysisResult,
} from "./analysis.types";

const getErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError(error)) {
        return (
            error.response?.data?.message ||
            "Something went wrong. Please try again."
        );
    }

    return "Something went wrong. Please try again.";
};

export const createStrategy = createAsyncThunk(
    "strategies/create",
    async (payload: CreateStrategyPayload, { rejectWithValue }) => {
        try {
            return await createStrategyApi(payload);
        } catch (error: unknown) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);

export const getStrategies = createAsyncThunk(
    "strategies/getAll",
    async (_, { rejectWithValue }) => {
        try {
            return await getStrategiesApi();
        } catch (error: unknown) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);

export const getStrategyById = createAsyncThunk(
    "strategies/getById",
    async (strategyId: number, { rejectWithValue }) => {
        try {
            return await getStrategyByIdApi(strategyId);
        } catch (error: unknown) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);

export const deleteStrategy = createAsyncThunk(
    "strategies/delete",
    async (strategyId: number, { rejectWithValue }) => {
        try {
            await deleteStrategyApi(strategyId);
            return strategyId;
        } catch (error: unknown) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);

export const getStrategyPresets = createAsyncThunk(
    "strategies/getPresets",
    async (_, { rejectWithValue }) => {
        try {
            return await getStrategyPresetsApi();
        } catch (error: unknown) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);

export const analyzeStrategy = createAsyncThunk<ApiResponse<StrategyAnalysisResult>,StrategyAnalysisPayload,{ rejectValue: string }>(
    "strategies/analyze",
    async (payload, { rejectWithValue }) => {
        try {
            return await analyzeStrategyApi(payload);
        } catch (error: unknown) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);

export const getStrategyAnalysisResults = createAsyncThunk<
    ApiResponse<StrategyAnalysisResult[]>,
    number | undefined,
    { rejectValue: string }
>(
    "strategies/getAnalysisResults",
    async (strategyId, { rejectWithValue }) => {
        try {
            return await getStrategyAnalysisResultsApi(strategyId);
        } catch (error: unknown) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);


export const explainStrategy = createAsyncThunk<
    ApiResponse<StrategyExplanation>,
    string,
    { rejectValue: string }
>(
    "strategies/explain",
    async (resultId, { rejectWithValue }) => {
        try {
            return await explainStrategyApi(resultId);
        } catch (error: unknown) {
            return rejectWithValue(getErrorMessage(error));
        }
    }
);

