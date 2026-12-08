
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    CalendarDays,
    Layers,
    Trash2,
    Eye,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
    analyzeStrategy,
    getStrategies,
    deleteStrategy,
} from "@/features/strategies/strategyThunk";
import {
    clearSelectedStrategy,
} from "@/features/strategies/strategySlice";

import type { Strategy } from "@/features/strategies/strategy.types";

const SavedStrategies = () => {
    const dispatch = useAppDispatch();
    const router = useRouter();

    const {
        optionChains,
        isFetching: isFetchingOptionChains,
    } = useAppSelector((state) => state.optionChain);

    const {
        strategies,
        isFetching,
        isDeleting,
        error,
    } = useAppSelector((state) => state.strategies);

    const [analyzingId, setAnalyzingId] = useState<number | null>(null);
    const [analysisError, setAnalysisError] = useState<string | null>(null);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    useEffect(() => {
        dispatch(getStrategies());
    }, [dispatch]);

    const handleDelete = async (strategyId: number) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this strategy?"
        );

        if (!confirmed) return;

        setDeleteError(null);

        try {
            await dispatch(deleteStrategy(strategyId)).unwrap();
        } catch (error) {
            setDeleteError(
                typeof error === "string"
                    ? error
                    : "Failed to delete strategy. Please try again."
            );
        }
    };

    const handleAnalyze = async (strategy: Strategy) => {
        setAnalysisError(null);

        if (isFetchingOptionChains) {
            setAnalysisError(
                "Please wait while option chain snapshots are loading."
            );
            return;
        }

        const matchingSnapshots = optionChains
            .filter((snapshot) => {
                return (
                    snapshot.underlying === strategy.underlying &&
                    new Date(snapshot.expiry).getTime() ===
                        new Date(strategy.expiry).getTime() &&
                    Number(snapshot.spotPrice) ===
                        Number(strategy.spotPrice)
                );
            })
            .sort(
                (a, b) =>
                    new Date(b.snapshotAt).getTime() -
                    new Date(a.snapshotAt).getTime()
            );

        const snapshot = matchingSnapshots[0];

        if (!snapshot) {
            setAnalysisError(
                `No matching option chain found for ${strategy.name}.`
            );
            return;
        }

        setAnalyzingId(strategy.id);

        try {
            await dispatch(
                analyzeStrategy({
                    snapshotId: snapshot._id,
                    strategyId: strategy.id,
                    legs: strategy.legs.map((leg) => ({
                        optionType: leg.optionType,
                        side: leg.side,
                        strike: Number(leg.strike),
                        lots: leg.lots,
                    })),
                })
            ).unwrap();

            router.push("/analysis");
        } catch (error) {
            setAnalysisError(
                typeof error === "string"
                    ? error
                    : "Failed to analyze strategy. Please try again."
            );
        } finally {
            setAnalyzingId(null);
        }
    };

    return (
        <section className="mt-10 space-y-5">

            {/* Header */}
            <div>
                <h2 className="text-xl font-semibold text-white">
                    Saved Strategies
                </h2>

                <p className="mt-1 text-sm text-zinc-400">
                    View, analyze and manage your saved option strategies.
                </p>
            </div>

            {/* API Errors */}
            {error && (
                <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                    {error}
                </p>
            )}

            {deleteError && (
                <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                    {deleteError}
                </p>
            )}

            {analysisError && (
                <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                    {analysisError}
                </p>
            )}

            {/* Loading State */}
            {isFetching ? (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">
                    <p className="text-sm text-zinc-400">
                        Loading strategies...
                    </p>
                </div>
            ) : strategies.length === 0 ? (

                /* Empty State */
                <div className="rounded-xl border border-dashed border-zinc-700 bg-zinc-900/30 p-8 text-center">
                    <Layers
                        size={32}
                        className="mx-auto text-zinc-500"
                    />

                    <h3 className="mt-3 font-medium text-white">
                        No saved strategies
                    </h3>

                    <p className="mt-1 text-sm text-zinc-400">
                        Create and save your first strategy using the builder above.
                    </p>
                </div>
            ) : (

                /* Strategies Grid */
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {strategies.map((strategy) => (
                        <div
                            key={strategy.id}
                            className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 transition hover:border-zinc-700 sm:p-5"
                        >
                            {/* Card Header */}
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <h3 className="truncate font-semibold text-white">
                                        {strategy.name}
                                    </h3>

                                    <p className="mt-1 text-sm text-zinc-400">
                                        {strategy.underlying}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => handleDelete(strategy.id)}
                                    disabled={isDeleting || analyzingId !== null}
                                    aria-label={`Delete ${strategy.name}`}
                                    className="shrink-0 rounded-lg p-2 text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <Trash2 size={17} />
                                </button>
                            </div>

                            {/* Description */}
                            {strategy.description && (
                                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                                    {strategy.description}
                                </p>
                            )}

                            {/* Strategy Details */}
                            <div className="mt-4 flex flex-wrap gap-4 text-xs text-zinc-400">
                                <span className="flex items-center gap-1.5">
                                    <Layers size={14} />
                                    {strategy.legs.length} Legs
                                </span>

                                <span className="flex items-center gap-1.5">
                                    <CalendarDays size={14} />
                                    {new Date(
                                        strategy.expiry
                                    ).toLocaleDateString("en-IN")}
                                </span>
                            </div>

                            {/* Strategy Actions */}
                            <div className="mt-5 grid grid-cols-2 gap-3">
                                {/* View Details */}
                                <button
                                    type="button"
                                    onClick={() => {
                                        dispatch(clearSelectedStrategy());
                                        router.push(`/strategies/${strategy.id}`);
                                    }}
                                    disabled={isDeleting || analyzingId !== null}
                                    className="flex items-center justify-center gap-2 rounded-lg border border-zinc-700 px-3 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-zinc-500 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <Eye size={16} />
                                    View Details
                                </button>

                                {/* Analyze */}
                                <button
                                    type="button"
                                    onClick={() => handleAnalyze(strategy)}
                                    disabled={
                                        analyzingId !== null ||
                                        isDeleting ||
                                        isFetchingOptionChains
                                    }
                                    className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {analyzingId === strategy.id
                                        ? "Analyzing..."
                                        : "Analyze Strategy"}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
};

export default SavedStrategies;
