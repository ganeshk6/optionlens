
"use client";

import { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import StrategyExplanation from "@/components/analysis/StrategyExplanation";

import DashboardHeader from "@/components/layout/DashboardHeader";
import PayoffChart from "@/components/analysis/PayoffChart";
import TheoreticalPnlChart from "@/components/analysis/TheoreticalPnlChart";
import AnalysisHistory from "@/components/analysis/AnalysisHistory";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
    getStrategyAnalysisResults,
    explainStrategy,
} from "@/features/strategies/strategyThunk";

const AnalysisPage = () => {
    const dispatch = useAppDispatch();

    const {
        analysisResult,
        analysisResults,
        isFetchingResults,
        error,
        explanation,
        isExplaining,
        explanationError,
        explanationResultId,
        explainingResultId,
        explanationErrorResultId,
    } = useAppSelector((state) => state.strategies);
    const hasRequestedHistory = useRef(false);

    useEffect(() => {
        if (hasRequestedHistory.current) return;

        hasRequestedHistory.current = true;

        if (analysisResults.length === 0) {
            dispatch(getStrategyAnalysisResults(undefined));
        }
    }, [dispatch, analysisResults.length]);

    useEffect(() => {
        if (!analysisResult && analysisResults.length === 0) {
            dispatch(getStrategyAnalysisResults(undefined));
        }
    }, [dispatch, analysisResult, analysisResults.length]);

    const result = analysisResult ?? analysisResults[0] ?? null;

    const hasCurrentExplanation = explanationResultId === result?._id;
    const isExplainingCurrentResult = explainingResultId === result?._id;
    const hasCurrentExplanationError = explanationErrorResultId === result?._id;

    const formatPrice = (value: number | string) => {
        if (value === "Unlimited") return "Unlimited";

        const number = Number(value);

        if (!Number.isFinite(number)) return "—";

        return `₹${number.toLocaleString("en-IN", {
            maximumFractionDigits: 2,
        })}`;
    };

    const stats = result
        ? [
              {
                  label: "Max Profit",
                  value: formatPrice(result.maxProfit),
                  color: "text-emerald-400",
              },
              {
                  label: "Max Loss",
                  value: formatPrice(result.maxLoss),
                  color: "text-red-400",
              },
              {
                  label: "Spot Price",
                  value: formatPrice(result.spotPrice),
                  color: "text-white",
              },
              {
                  label: "Breakeven Points",
                  value: result.breakevens.length.toString(),
                  color: "text-blue-400",
              },
          ]
        : [];

    return (
        <div className="min-h-screen p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl">
                <DashboardHeader
                    title="Strategy Analysis"
                    description="Analyze strategy risk, returns, payoff and Greeks."
                />

                {isFetchingResults && !result && (
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">
                        <p className="text-sm text-zinc-400">
                            Loading analysis results...
                        </p>
                    </div>
                )}

                {error && !result && (
                    <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {!isFetchingResults && !result && !error && (
                    <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/30 p-10 text-center">
                        <h2 className="text-lg font-semibold text-white">
                            No Analysis Available
                        </h2>
                        <p className="mt-2 text-sm text-zinc-400">
                            Create and analyze a strategy to see its results here.
                        </p>
                    </div>
                )}

                {result && (
                    <div className="space-y-6">
                        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-semibold text-white">
                                        {result.underlying} Strategy
                                    </h2>
                                    <p className="mt-1 text-sm text-zinc-400">
                                        Expiry:{" "}
                                        {new Date(result.expiry).toLocaleDateString("en-IN")}
                                    </p>
                                </div>

                                <p className="text-xs text-zinc-500">
                                    Calculated:{" "}
                                    {new Date(result.calculatedAt).toLocaleString("en-IN")}
                                </p>
                            </div>
                        </section>
         
                        <section className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-5">
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-lg font-semibold text-white">
                                        AI Strategy Explanation
                                    </h2>
                                    <p className="mt-1 text-sm text-zinc-400">
                                        Understand this strategy in simple beginner-friendly language.
                                    </p>
                                </div>

                                <button
                                    onClick={() => dispatch(explainStrategy(result._id))}
                                    disabled={isExplainingCurrentResult}
                                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isExplainingCurrentResult
                                        ? "Generating Explanation..."
                                        : hasCurrentExplanation
                                            ? "Regenerate Explanation"
                                            : "Explain This Strategy"}
                                </button>
                            </div>

                            {isExplainingCurrentResult && (
                                <p className="mt-5 text-sm text-indigo-300">
                                    AI is analyzing your strategy. Please wait...
                                </p>
                            )}

                            {hasCurrentExplanationError && (
                                <div className="mt-5 rounded-lg border border-red-500/20 bg-red-500/10 p-4">
                                    <p className="text-sm text-red-400">
                                        {explanationError}
                                    </p>

                                    <button
                                        onClick={() => dispatch(explainStrategy(result._id))}
                                        disabled={isExplainingCurrentResult}
                                        className="mt-3 text-sm font-medium text-indigo-400 hover:text-indigo-300"
                                    >
                                        Try Again
                                    </button>
                                </div>
                            )}

                            {hasCurrentExplanation && !isExplainingCurrentResult && explanation && (
                                <StrategyExplanation explanation={explanation} />
                            )}
                        </section>

                        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {stats.map((stat) => (
                                <div
                                    key={stat.label}
                                    className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5"
                                >
                                    <p className="text-sm text-zinc-400">
                                        {stat.label}
                                    </p>
                                    <p className={`mt-3 text-2xl font-bold ${stat.color}`}>
                                        {stat.value}
                                    </p>
                                </div>
                            ))}
                        </section>

                        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
                            <h2 className="text-lg font-semibold text-white">
                                Net Greeks
                            </h2>

                            {!result.netGreeks ? (
                                <p className="mt-4 text-sm text-zinc-400">
                                    Greeks data is not available for this analysis.
                                </p>
                            ) : (
                                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                                    {Object.entries(result.netGreeks).map(([key, value]) => (
                                        <div key={key}>
                                            <p className="text-sm capitalize text-zinc-400">
                                                {key}
                                            </p>
                                            <p className="mt-1 text-xl font-semibold text-white">
                                                {Number(value).toFixed(4)}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                        
                        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                            <PayoffChart
                                data={result.payoffCurve}
                                spotPrice={Number(result.spotPrice)}
                            />

                            <TheoreticalPnlChart
                                data={result.theoreticalPnlCurve}
                                spotPrice={Number(result.spotPrice)}
                            />
                        </section>

                        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
                            <h2 className="text-lg font-semibold text-white">
                                Breakeven Points
                            </h2>

                            {result.breakevens.length === 0 ? (
                                <p className="mt-3 text-sm text-zinc-400">
                                    No breakeven points available.
                                </p>
                            ) : (
                                <div className="mt-4 flex flex-wrap gap-3">
                                    {result.breakevens.map((price, index) => (
                                        <div
                                            key={`${price}-${index}`}
                                            className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3"
                                        >
                                            <p className="text-xs text-zinc-400">
                                                Breakeven {index + 1}
                                            </p>
                                            <p className="mt-1 font-semibold text-white">
                                                {formatPrice(price)}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
                            <h2 className="text-lg font-semibold text-white">
                                Strategy Legs
                            </h2>

                            <div className="mt-4 space-y-3">
                                {result.legs.map((leg, index) => (
                                    <div
                                        key={index}
                                        className="grid grid-cols-2 gap-3 rounded-lg border border-zinc-800 p-4 sm:grid-cols-4 lg:grid-cols-5"
                                    >
                                        <div>
                                            <p className="text-xs text-zinc-500">Option</p>
                                            <p className="mt-1 text-sm font-medium text-white">
                                                {leg.optionType}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-zinc-500">Position</p>
                                            <p className={`mt-1 text-sm font-medium ${
                                                leg.side === "BUY"
                                                    ? "text-emerald-400"
                                                    : "text-red-400"
                                            }`}>
                                                {leg.side}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-zinc-500">Strike</p>
                                            <p className="mt-1 text-sm text-white">
                                                {formatPrice(leg.strike)}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-zinc-500">Lots</p>
                                            <p className="mt-1 text-sm text-white">
                                                {leg.lots}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-zinc-500">Entry Price</p>
                                            <p className="mt-1 text-sm text-white">
                                                {formatPrice(leg.entryPrice)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                )}
                <AnalysisHistory />
            </div>
        </div>
    );
};

export default AnalysisPage;
