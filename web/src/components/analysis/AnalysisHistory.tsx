
"use client";
import { CalendarDays, History, TrendingUp, RefreshCw } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setAnalysisResult } from "@/features/strategies/strategySlice";
import { getStrategyAnalysisResults } from "@/features/strategies/strategyThunk";
import type { StrategyAnalysisResult } from "@/features/strategies/analysis.types";

const formatPrice = (value: number | "Unlimited") => {
    if (value === "Unlimited") return value;

    return `₹${Number(value).toLocaleString("en-IN", {
        maximumFractionDigits: 2,
    })}`;
};

const AnalysisHistory = () => {
    const dispatch = useAppDispatch();

    const {
        analysisResults,
        analysisResult,
        isFetchingResults,
        error,
    } = useAppSelector((state) => state.strategies);

    const handleSelect = (result: StrategyAnalysisResult) => {
        dispatch(setAnalysisResult(result));
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleRefresh = () => {
        dispatch(getStrategyAnalysisResults(undefined));
    };

    if (isFetchingResults && analysisResults.length === 0) {
        return null;
    }

    return (
        <section className="mt-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <History size={20} className="text-blue-400" />
                        <h2 className="text-xl font-semibold text-white">
                            Analysis History
                        </h2>
                    </div>

                    <p className="mt-1 text-sm text-zinc-400">
                        Browse your previously calculated strategy analyses.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={isFetchingResults}
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-300 transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <RefreshCw
                        size={15}
                        className={isFetchingResults ? "animate-spin" : ""}
                    />
                    {isFetchingResults ? "Refreshing..." : "Refresh"}
                </button>
            </div>

            {error && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                    {error}
                </div>
            )}

            {isFetchingResults && analysisResults.length === 0 ? (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">
                    <p className="text-sm text-zinc-400">
                        Loading analysis history...
                    </p>
                </div>
            ) : analysisResults.length === 0 ? (
                <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/30 p-6 text-center">
                    <History size={28} className="mx-auto text-zinc-500" />
                    <p className="mt-3 text-sm text-zinc-400">
                        No previous analysis found.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {analysisResults.map((result, index) => {
                        const isSelected =
                            analysisResult?.calculatedAt === result.calculatedAt;

                        return (
                            <button
                                type="button"
                                key={`${result.calculatedAt}-${index}`}
                                onClick={() => handleSelect(result)}
                                className={`w-full rounded-xl border p-4 text-left transition sm:p-5 ${
                                    isSelected
                                        ? "border-blue-500 bg-blue-500/5"
                                        : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-600"
                                }`}
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <h3 className="font-semibold text-white">
                                            {result.underlying} Analysis
                                        </h3>

                                        <p className="mt-1 text-xs text-zinc-400">
                                            {result.strategyId
                                                ? `Strategy #${result.strategyId}`
                                                : "Standalone Analysis"}
                                        </p>
                                    </div>

                                    <span className="rounded-md bg-zinc-800 px-2 py-1 text-xs text-zinc-300">
                                        {isSelected ? "Selected" : "View Analysis"}
                                    </span>
                                </div>

                                <div className="mt-4 grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-zinc-500">
                                            Max Profit
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-emerald-400">
                                            {formatPrice(result.maxProfit)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-zinc-500">
                                            Max Loss
                                        </p>
                                        <p className="mt-1 text-sm font-semibold text-red-400">
                                            {formatPrice(result.maxLoss)}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 flex flex-wrap gap-4 text-xs text-zinc-400">
                                    <span className="flex items-center gap-1.5">
                                        <TrendingUp size={14} />
                                        {result.legs.length} Legs
                                    </span>

                                    <span className="flex items-center gap-1.5">
                                        <CalendarDays size={14} />
                                        {new Date(result.expiry).toLocaleDateString("en-IN")}
                                    </span>
                                </div>

                                <p className="mt-3 text-xs text-zinc-500">
                                    Calculated:{" "}
                                    {new Date(result.calculatedAt).toLocaleString("en-IN")}
                                </p>
                            </button>
                        );
                    })}
                </div>
            )}
        </section>
    );
};

export default AnalysisHistory;
