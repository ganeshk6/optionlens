
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    CalendarDays,
    Layers,
    TrendingUp,
} from "lucide-react";

import DashboardHeader from "@/components/layout/DashboardHeader";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

import {
    getStrategyById,
    analyzeStrategy,
} from "@/features/strategies/strategyThunk";

import {
    clearSelectedStrategy,
    clearStrategyError,
} from "@/features/strategies/strategySlice";

const StrategyDetailsPage = () => {
    const params = useParams<{ id: string }>();
    const router = useRouter();
    const dispatch = useAppDispatch();
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisError, setAnalysisError] = useState<string | null>(null);

    const strategyId = Number(params.id);

    const {
        selectedStrategy,
        isFetchingDetails,
        error,
    } = useAppSelector((state) => state.strategies);

    const { optionChains, isFetching: isFetchingOptionChains } = useAppSelector((state) => state.optionChain);


    useEffect(() => {
        if (!Number.isInteger(strategyId) || strategyId <= 0) {
            return;
        }

        dispatch(clearSelectedStrategy());
        dispatch(clearStrategyError());
        dispatch(getStrategyById(strategyId));

        return () => {
            dispatch(clearSelectedStrategy());
        };
    }, [dispatch, strategyId]);

    const handleAnalyze = async () => {
        if (!selectedStrategy) return;

        setAnalysisError(null);

        if (isFetchingOptionChains) {
            setAnalysisError("Please wait while option chain snapshots are loading.");
            return;
        }

        const matchingSnapshots = optionChains
            .filter((snapshot) => {
                return (
                    snapshot.underlying === selectedStrategy.underlying &&
                    new Date(snapshot.expiry).getTime() ===
                        new Date(selectedStrategy.expiry).getTime() &&
                    Number(snapshot.spotPrice) ===
                        Number(selectedStrategy.spotPrice)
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
                `No matching option chain found for ${selectedStrategy.name}.`
            );
            return;
        }

        setIsAnalyzing(true);

        try {
            await dispatch(
                analyzeStrategy({
                    snapshotId: snapshot._id,
                    strategyId: selectedStrategy.id,
                    legs: selectedStrategy.legs.map((leg) => ({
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
            setIsAnalyzing(false);
        }
    };

    const formatPrice = (value: number | string) => {
        const price = Number(value);

        return Number.isFinite(price)
            ? `₹${price.toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
              })}`
            : "—";
    };

    if (!Number.isInteger(strategyId) || strategyId <= 0) {
        return (
            <div className="p-4 sm:p-6 lg:p-8">
                <p className="text-red-400">
                    Invalid strategy ID.
                </p>

                <button
                    onClick={() => router.push("/strategies")}
                    className="mt-4 text-sm text-blue-400 hover:text-blue-300"
                >
                    Back to Strategies
                </button>
            </div>
        );
    }

    if (isFetchingDetails) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <p className="text-sm text-zinc-400">
                    Loading strategy details...
                </p>
            </div>
        );
    }

    if (error || !selectedStrategy || selectedStrategy.id !== strategyId) {
        return (
            <div className="p-4 sm:p-6 lg:p-8">
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5">
                    <p className="text-sm text-red-400">
                        {error || "Strategy not found."}
                    </p>

                    <Link
                        href="/strategies"
                        className="mt-4 inline-flex text-sm font-medium text-blue-400 hover:text-blue-300"
                    >
                        Back to Strategies
                    </Link>
                </div>
            </div>
        );
    }

    const strategy = selectedStrategy;

    return (
        <div className="min-h-screen p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl">
                <button
                    onClick={() => router.push("/strategies")}
                    className="mb-5 flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
                >
                    <ArrowLeft size={16} />
                    Back to Strategies
                </button>

                <DashboardHeader
                    title={strategy.name}
                    description={
                        strategy.description ||
                        "View your saved options strategy details."
                    }
                />

                {/* Overview */}
                <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
                        <div className="flex items-center gap-2 text-sm text-zinc-400">
                            <TrendingUp size={16} />
                            Underlying
                        </div>
                        <p className="mt-3 text-xl font-semibold text-white">
                            {strategy.underlying}
                        </p>
                    </div>

                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
                        <div className="flex items-center gap-2 text-sm text-zinc-400">
                            <CalendarDays size={16} />
                            Expiry
                        </div>
                        <p className="mt-3 text-xl font-semibold text-white">
                            {new Date(strategy.expiry).toLocaleDateString("en-IN")}
                        </p>
                    </div>

                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
                        <div className="flex items-center gap-2 text-sm text-zinc-400">
                            <TrendingUp size={16} />
                            Spot Price
                        </div>
                        <p className="mt-3 text-xl font-semibold text-white">
                            {formatPrice(strategy.spotPrice)}
                        </p>
                    </div>

                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
                        <div className="flex items-center gap-2 text-sm text-zinc-400">
                            <Layers size={16} />
                            Total Legs
                        </div>
                        <p className="mt-3 text-xl font-semibold text-white">
                            {strategy.legs.length}
                        </p>
                    </div>
                </section>

                {/* Strategy Information */}
                <section className="mt-8 rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
                    <h2 className="text-lg font-semibold text-white">
                        Strategy Information
                    </h2>

                    <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                            <p className="text-xs text-zinc-500">
                                Strategy ID
                            </p>
                            <p className="mt-1 text-sm text-zinc-200">
                                #{strategy.id}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-zinc-500">
                                Lot Size
                            </p>
                            <p className="mt-1 text-sm text-zinc-200">
                                {strategy.lotSize}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-zinc-500">
                                Created At
                            </p>
                            <p className="mt-1 text-sm text-zinc-200">
                                {new Date(strategy.createdAt).toLocaleString("en-IN")}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Strategy Legs */}
                <section className="mt-8">
                    <div className="mb-5">
                        <h2 className="text-lg font-semibold text-white">
                            Strategy Legs
                        </h2>
                        <p className="mt-1 text-sm text-zinc-400">
                            Complete breakdown of your strategy positions.
                        </p>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-zinc-800">
                        <table className="w-full min-w-[650px] text-left text-sm">
                            <thead className="bg-zinc-900 text-xs uppercase text-zinc-400">
                                <tr>
                                    <th className="px-5 py-4">Option Type</th>
                                    <th className="px-5 py-4">Position</th>
                                    <th className="px-5 py-4">Strike</th>
                                    <th className="px-5 py-4">Lots</th>
                                    <th className="px-5 py-4">Entry Price</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-zinc-800 bg-zinc-950/50">
                                {strategy.legs.map((leg) => (
                                    <tr key={leg.id}>
                                        <td className="px-5 py-4 text-zinc-200">
                                            {leg.optionType}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                                                    leg.side === "BUY"
                                                        ? "bg-emerald-500/10 text-emerald-400"
                                                        : "bg-red-500/10 text-red-400"
                                                }`}
                                            >
                                                {leg.side}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-zinc-200">
                                            {formatPrice(leg.strike)}
                                        </td>

                                        <td className="px-5 py-4 text-zinc-200">
                                            {leg.lots}
                                        </td>

                                        <td className="px-5 py-4 text-zinc-200">
                                            {formatPrice(leg.entryPrice)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <div className="mt-8 flex justify-end">
                    <div className="mt-8 space-y-3">
                        {analysisError && (
                            <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                                {analysisError}
                            </p>
                        )}

                        <div className="flex justify-end">
                            <button
                                type="button"
                                onClick={handleAnalyze}
                                disabled={isAnalyzing || isFetchingOptionChains}
                                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isAnalyzing ? "Analyzing..." : "View Analysis"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StrategyDetailsPage;
