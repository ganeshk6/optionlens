
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type {
    Strategy,
    StrategyPreset,
} from "./strategy.types";
import type { StrategyAnalysisResult } from "./analysis.types";

import {
    createStrategy,
    getStrategies,
    getStrategyById,
    deleteStrategy,
    getStrategyPresets,
    analyzeStrategy,
    getStrategyAnalysisResults,
    explainStrategy,
} from "./strategyThunk";

interface StrategyState {
    strategies: Strategy[];
    selectedStrategy: Strategy | null;
    presets: StrategyPreset[];
    analysisResult: StrategyAnalysisResult | null;
    analysisResults: StrategyAnalysisResult[];

    isCreating: boolean;
    isFetching: boolean;
    isFetchingDetails: boolean;
    isDeleting: boolean;
    isFetchingPresets: boolean;
    isAnalyzing: boolean;
    isFetchingResults: boolean;
    hasFetchedStrategies: boolean;
    hasFetchedResults: boolean;

    explanation: string | null;
    isExplaining: boolean;
    explanationError: string | null;

    explanationResultId: string | null;
    explainingResultId: string | null;
    explanationErrorResultId: string | null;

    error: string | null;
}

const initialState: StrategyState = {
    strategies: [],
    selectedStrategy: null,
    presets: [],
    analysisResult: null,
    analysisResults: [],

    isCreating: false,
    isFetching: false,
    isFetchingDetails: false,
    isDeleting: false,
    isFetchingPresets: false,
    isAnalyzing: false,
    isFetchingResults: false,
    hasFetchedStrategies: false,
    hasFetchedResults: false,

    explanation: null,
    isExplaining: false,
    explanationError: null,

    explanationResultId: null,
    explainingResultId: null,
    explanationErrorResultId: null,

    error: null,
};

const strategySlice = createSlice({
    name: "strategies",
    initialState,
    reducers: {
        clearStrategyError: (state) => {
            state.error = null;
        },

        clearSelectedStrategy: (state) => {
            state.selectedStrategy = null;
        },

        clearAnalysisResult: (state) => {
            state.analysisResult = null;
        },

        setAnalysisResult: (state, action: PayloadAction<StrategyAnalysisResult>) => {
            state.analysisResult = action.payload;
        },
    },

    extraReducers: (builder) => {
        builder
            .addCase(createStrategy.pending, (state) => {
                state.isCreating = true;
                state.error = null;
            })
            .addCase(createStrategy.fulfilled, (state, action) => {
                state.isCreating = false;
                state.strategies.unshift(action.payload.data);
                state.selectedStrategy = action.payload.data;
            })
            .addCase(createStrategy.rejected, (state, action) => {
                state.isCreating = false;
                state.error =
                    (action.payload as string) ??
                    "Failed to create strategy.";
            })

            .addCase(getStrategies.pending, (state) => {
                state.isFetching = true;
                state.error = null;
            })
            .addCase(getStrategies.fulfilled, (state, action) => {
                state.isFetching = false;
                state.hasFetchedStrategies = true;
                state.strategies = action.payload.data;
            })
            .addCase(getStrategies.rejected, (state, action) => {
                state.isFetching = false;
                state.hasFetchedStrategies = false;
                state.error =
                    (action.payload as string) ??
                    "Failed to fetch strategies.";
            })

            .addCase(getStrategyById.pending, (state) => {
                state.isFetchingDetails = true;
                state.error = null;
            })
            .addCase(getStrategyById.fulfilled, (state, action) => {
                state.isFetchingDetails = false;
                state.selectedStrategy = action.payload.data;
            })
            .addCase(getStrategyById.rejected, (state, action) => {
                state.isFetchingDetails = false;
                state.error =
                    (action.payload as string) ??
                    "Failed to fetch strategy details.";
            })

            .addCase(deleteStrategy.pending, (state) => {
                state.isDeleting = true;
                state.error = null;
            })
            .addCase(deleteStrategy.fulfilled, (state, action) => {
                state.isDeleting = false;
                state.strategies = state.strategies.filter(
                    (strategy) => strategy.id !== action.payload
                );

                if (state.selectedStrategy?.id === action.payload) {
                    state.selectedStrategy = null;
                }
            })
            .addCase(deleteStrategy.rejected, (state, action) => {
                state.isDeleting = false;
                state.error =
                    (action.payload as string) ??
                    "Failed to delete strategy.";
            })

            .addCase(getStrategyPresets.pending, (state) => {
                state.isFetchingPresets = true;
                state.error = null;
            })
            .addCase(getStrategyPresets.fulfilled, (state, action) => {
                state.isFetchingPresets = false;
                state.presets = action.payload.data;
            })
            .addCase(getStrategyPresets.rejected, (state, action) => {
                state.isFetchingPresets = false;
                state.error =
                    (action.payload as string) ??
                    "Failed to fetch strategy presets.";
            })

            .addCase(analyzeStrategy.pending, (state) => {
                state.isAnalyzing = true;
                state.error = null;
                state.analysisResult = null;
            })
            .addCase(analyzeStrategy.fulfilled, (state, action) => {
                state.isAnalyzing = false;

                const newResult = action.payload.data;

                state.analysisResult = newResult;

                state.analysisResults = [
                    newResult,
                    ...state.analysisResults.filter(
                        (result) =>
                            result.calculatedAt !== newResult.calculatedAt
                    ),
                ];
            })
            .addCase(analyzeStrategy.rejected, (state, action) => {
                state.isAnalyzing = false;
                state.error =
                    (action.payload as string) ??
                    "Failed to analyze strategy.";
            })

            .addCase(getStrategyAnalysisResults.pending, (state) => {
                state.isFetchingResults = true;
                state.error = null;
            })
            .addCase(getStrategyAnalysisResults.fulfilled, (state, action) => {
                state.isFetchingResults = false;
                state.hasFetchedResults = true;
                state.analysisResults = action.payload.data;
            })
            .addCase(getStrategyAnalysisResults.rejected, (state, action) => {
                state.isFetchingResults = false;
                state.hasFetchedResults = false;
                state.error =
                    (action.payload as string) ??
                    "Failed to fetch analysis results.";
            })

            .addCase(explainStrategy.pending, (state, action) => {
                state.isExplaining = true;
                state.explanation = null;
                state.explanationError = null;

                state.explainingResultId = action.meta.arg;
                state.explanationResultId = null;
            })
            .addCase(explainStrategy.fulfilled, (state, action) => {
                state.isExplaining = false;
                state.explanation = action.payload.data.explanation;

                state.explanationResultId = action.payload.data.resultId;
                state.explainingResultId = null;
            })
            .addCase(explainStrategy.rejected, (state, action) => {
                state.isExplaining = false;
                state.explanationError =
                    action.payload ?? "Failed to generate strategy explanation.";

                state.explainingResultId = null;
                state.explanationErrorResultId = action.meta.arg;
            });

    },
});

export const {
    clearStrategyError,
    clearSelectedStrategy,
    clearAnalysisResult,
    setAnalysisResult,
} = strategySlice.actions;

export default strategySlice.reducer;
