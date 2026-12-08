"use client";

import { useEffect, useMemo } from "react";
import {
    Layers,
    BookmarkCheck,
    FileSpreadsheet,
    ChartNoAxesCombined,
    Upload,
    PlusCircle,
    ChartLine,
} from "lucide-react";

import DashboardHeader from "@/components/layout/DashboardHeader";
import StatCard from "@/components/ui/StatCard";
import StrategyCard from "@/components/ui/StrategyCard";
import QuickActionCard from "@/components/ui/QuickActionCard";
import EmptyState from "@/components/ui/EmptyState";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getStrategies } from "@/features/strategies/strategyThunk";
import { getOptionChain } from "@/features/option-chain/optionChainThunk";
import { getStrategyAnalysisResults } from "@/features/strategies/strategyThunk";

const quickActions = [
    {
        title: "Upload Option Chain",
        description: "Import option chain data using CSV.",
        href: "/option-chain",
        icon: Upload,
    },
    {
        title: "Create Strategy",
        description: "Build a custom options strategy.",
        href: "/strategies",
        icon: PlusCircle,
    },
    {
        title: "View Analysis",
        description: "Explore payoff charts and Greeks.",
        href: "/analysis",
        icon: ChartLine,
    },
];

const DashboardPage = () => {
    const dispatch = useAppDispatch();

    const {
        strategies,
        analysisResults,
        isFetching: isFetchingStrategies,
        isFetchingResults,
        hasFetchedStrategies,
        error: strategyError,
        hasFetchedResults,
    } = useAppSelector((state) => state.strategies);

    const {
        optionChains,
        isFetching: isFetchingOptionChains,
        error: optionChainError,
        hasFetched: hasFetchedOptionChains,
    } = useAppSelector((state) => state.optionChain);

    useEffect(() => {
        if (!hasFetchedStrategies && !isFetchingStrategies) {
            dispatch(getStrategies());
        }

        if (!hasFetchedOptionChains && !isFetchingOptionChains) {
            dispatch(getOptionChain());
        }

        if (!hasFetchedResults && !isFetchingResults) {
            dispatch(getStrategyAnalysisResults(undefined));
        }
    }, [
        dispatch,
        hasFetchedStrategies,
        isFetchingStrategies,
        hasFetchedOptionChains,
        isFetchingOptionChains,
        hasFetchedResults,
        isFetchingResults,
    ]);

    const recentStrategies = useMemo(() => {
        return [...strategies]
            .sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime()
            )
            .slice(0, 3);
    }, [strategies]);

    const stats = [
        {
            title: "Total Strategies",
            value: isFetchingStrategies ? "..." : strategies.length,
            description: "Strategies created so far",
            icon: Layers,
        },
        {
            title: "Saved Strategies",
            value: isFetchingStrategies ? "..." : strategies.length,
            description: "Your saved trading strategies",
            icon: BookmarkCheck,
        },
        {
            title: "Option Chain Uploads",
            value: isFetchingOptionChains ? "..." : optionChains.length,
            description: "Uploaded option chain files",
            icon: FileSpreadsheet,
        },
        {
            title: "Recent Analyses",
            value: isFetchingResults ? "..." : analysisResults.length,
            description: "Strategies analyzed so far",
            icon: ChartNoAxesCombined,
        },
    ];

    return (
        <div className="min-h-screen p-4 sm:p-6 lg:p-8">
            <DashboardHeader
                title="Dashboard"
                description="Overview of your options trading workspace."
            />

            {/* Overview Stats */}
            <section className="mt-8">
                <div className="mb-5">
                    <h2 className="text-lg font-semibold text-white">
                        Overview
                    </h2>
                    <p className="mt-1 text-sm text-zinc-400">
                        Your trading workspace at a glance.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat) => (
                        <StatCard key={stat.title} {...stat} />
                    ))}
                </div>
            </section>

            {(strategyError || optionChainError) && (
                <div className="mt-4 space-y-2">
                    {strategyError && (
                        <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                            Strategies: {strategyError}
                        </p>
                    )}

                    {optionChainError && (
                        <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                            Option Chain: {optionChainError}
                        </p>
                    )}
                </div>
            )}

            {/* Recent Strategies */}
            <section className="mt-10">
                <div className="mb-5">
                    <h2 className="text-lg font-semibold text-white">
                        Recent Strategies
                    </h2>
                    <p className="mt-1 text-sm text-zinc-400">
                        Your recently created options strategies.
                    </p>
                </div>

                {isFetchingStrategies ? (
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">
                        <p className="text-sm text-zinc-400">
                            Loading strategies...
                        </p>
                    </div>
                ) : recentStrategies.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {recentStrategies.map((strategy) => (
                            <StrategyCard
                                key={strategy.id}
                                name={strategy.name}
                                description={
                                    strategy.description ?? "No description provided."
                                }
                                legs={strategy.legs.length}
                                createdAt={strategy.createdAt}
                            />
                        ))}
                    </div>
                ) : (
                    <EmptyState
                        icon={Layers}
                        title="No strategies yet"
                        description="You haven't created any options strategies. Start by building your first strategy."
                        actionLabel="Create Strategy"
                        actionHref="/strategies"
                    />
                )}
            </section>

            {/* Quick Actions */}
            <section className="mt-10">
                <div className="mb-5">
                    <h2 className="text-lg font-semibold text-white">
                        Quick Actions
                    </h2>
                    <p className="mt-1 text-sm text-zinc-400">
                        Quickly access your workspace tools.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    {quickActions.map((action) => (
                        <QuickActionCard
                            key={action.title}
                            {...action}
                        />
                    ))}
                </div>
            </section>
        </div>
    );
};

export default DashboardPage;