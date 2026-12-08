
"use client";

import {
    Activity,
    TrendingUp,
    TrendingDown,
    BarChart3,
} from "lucide-react";

import type { OptionContract } from "@/features/option-chain/optionChain.api";

interface OptionChainStatisticsProps {
    contracts: OptionContract[];
}

const formatNumber = (value: number) => {
    return value.toLocaleString("en-IN");
};

const OptionChainStatistics = ({
    contracts,
}: OptionChainStatisticsProps) => {
    const callContracts = contracts.filter(
        (contract) => contract.type === "CE"
    );

    const putContracts = contracts.filter(
        (contract) => contract.type === "PE"
    );

    const totalCallOI = callContracts.reduce(
        (total, contract) => total + (contract.oi ?? 0),
        0
    );

    const totalPutOI = putContracts.reduce(
        (total, contract) => total + (contract.oi ?? 0),
        0
    );

    const highestCallOI = callContracts.reduce(
        (highest, contract) =>
            (contract.oi ?? 0) > (highest?.oi ?? 0)
                ? contract
                : highest,
        undefined as OptionContract | undefined
    );

    const highestPutOI = putContracts.reduce(
        (highest, contract) =>
            (contract.oi ?? 0) > (highest?.oi ?? 0)
                ? contract
                : highest,
        undefined as OptionContract | undefined
    );

    const pcr =
        totalCallOI > 0
            ? totalPutOI / totalCallOI
            : null;

    const statistics = [
        {
            title: "Total Call OI",
            value: formatNumber(totalCallOI),
            description: `${callContracts.length} Call contracts`,
            icon: TrendingUp,
            color: "text-green-400",
            background: "bg-green-500/10",
        },
        {
            title: "Total Put OI",
            value: formatNumber(totalPutOI),
            description: `${putContracts.length} Put contracts`,
            icon: TrendingDown,
            color: "text-red-400",
            background: "bg-red-500/10",
        },
        {
            title: "Put Call Ratio",
            value: pcr !== null ? pcr.toFixed(2) : "—",
            description: "Total Put OI / Total Call OI",
            icon: Activity,
            color: "text-blue-400",
            background: "bg-blue-500/10",
        },
        {
            title: "Total Contracts",
            value: formatNumber(contracts.length),
            description: "Available contracts",
            icon: BarChart3,
            color: "text-purple-400",
            background: "bg-purple-500/10",
        },
    ];

    return (
        <section className="space-y-5">
            <div>
                <h3 className="text-lg font-semibold text-white">
                    Option Chain Statistics
                </h3>
                <p className="mt-1 text-sm text-zinc-400">
                    Open interest overview and market indicators.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statistics.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.title}
                            className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm text-zinc-400">
                                    {item.title}
                                </p>

                                <div
                                    className={`rounded-lg p-2 ${item.background}`}
                                >
                                    <Icon
                                        size={18}
                                        className={item.color}
                                    />
                                </div>
                            </div>

                            <p className="mt-4 text-2xl font-semibold text-white">
                                {item.value}
                            </p>

                            <p className="mt-1 text-xs text-zinc-500">
                                {item.description}
                            </p>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-4">
                    <p className="text-sm text-green-400">
                        Highest Call OI
                    </p>

                    <p className="mt-2 text-xl font-semibold text-white">
                        {highestCallOI
                            ? formatNumber(highestCallOI.oi ?? 0)
                            : "—"}
                    </p>

                    <p className="mt-1 text-xs text-zinc-400">
                        Strike: {highestCallOI?.strike ?? "—"}
                    </p>
                </div>

                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4">
                    <p className="text-sm text-red-400">
                        Highest Put OI
                    </p>

                    <p className="mt-2 text-xl font-semibold text-white">
                        {highestPutOI
                            ? formatNumber(highestPutOI.oi ?? 0)
                            : "—"}
                    </p>

                    <p className="mt-1 text-xs text-zinc-400">
                        Strike: {highestPutOI?.strike ?? "—"}
                    </p>
                </div>
            </div>
        </section>
    );
};

export default OptionChainStatistics;
