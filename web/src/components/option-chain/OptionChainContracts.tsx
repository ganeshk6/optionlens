
"use client";

import { useMemo, useState } from "react";
import { Search, ArrowUpDown } from "lucide-react";

import type { OptionContract } from "@/features/option-chain/optionChain.api";

interface OptionChainContractsProps {
    contracts: OptionContract[];
}

type ContractFilter = "ALL" | "CE" | "PE";
type SortOrder = "ASC" | "DESC";

const formatPrice = (value?: number) => {
    return typeof value === "number" && Number.isFinite(value)
        ? `₹${value.toFixed(2)}`
        : "—";
};

const formatNumber = (value?: number) => {
    return typeof value === "number" && Number.isFinite(value)
        ? value.toLocaleString("en-IN")
        : "—";
};

const OptionChainContracts = ({
    contracts,
}: OptionChainContractsProps) => {
    const [filter, setFilter] = useState<ContractFilter>("ALL");
    const [sortOrder, setSortOrder] = useState<SortOrder>("ASC");
    const [search, setSearch] = useState("");

    const filteredContracts = useMemo(() => {
        let result = [...contracts];

        // Filter by CE / PE
        if (filter !== "ALL") {
            result = result.filter(
                (contract) => contract.type === filter
            );
        }

        // Search by symbol
        if (search.trim()) {
            const query = search.trim().toLowerCase();

            result = result.filter((contract) =>
                contract.symbol.toLowerCase().includes(query)
            );
        }

        // Sort by strike price
        result.sort((a, b) =>
            sortOrder === "ASC"
                ? a.strike - b.strike
                : b.strike - a.strike
        );

        return result;
    }, [contracts, filter, search, sortOrder]);
    console.log(contracts)
    return (
        <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50">
            <div className="space-y-4 border-b border-zinc-800 p-4">
                <div>
                    <h3 className="font-semibold text-white">
                        Option Contracts
                    </h3>
                    <p className="mt-1 text-xs text-zinc-400">
                        Showing {filteredContracts.length} of{" "}
                        {contracts.length} contracts
                    </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    {/* Search */}
                    <div className="relative w-full sm:max-w-xs">
                        <Search
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search symbol..."
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 py-2 pl-9 pr-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-blue-500"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {/* CE / PE Filter */}
                        {(["ALL", "CE", "PE"] as const).map((type) => (
                            <button
                                key={type}
                                type="button"
                                onClick={() => setFilter(type)}
                                className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                                    filter === type
                                        ? "bg-blue-600 text-white"
                                        : "border border-zinc-700 text-zinc-400 hover:bg-zinc-800"
                                }`}
                            >
                                {type}
                            </button>
                        ))}

                        {/* Strike Sorting */}
                        <button
                            type="button"
                            onClick={() =>
                                setSortOrder((current) =>
                                    current === "ASC" ? "DESC" : "ASC"
                                )
                            }
                            className="flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-300 transition hover:bg-zinc-800"
                        >
                            <ArrowUpDown size={14} />
                            Strike: {sortOrder === "ASC" ? "Low to High" : "High to Low"}
                        </button>
                    </div>
                </div>
            </div>

            {filteredContracts.length === 0 ? (
                <p className="p-6 text-center text-sm text-zinc-400">
                    No matching contracts found.
                </p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[750px] text-left text-sm">
                        <thead className="bg-zinc-800/60 text-xs uppercase text-zinc-400">
                            <tr>
                                <th className="px-4 py-3">Symbol</th>
                                <th className="px-4 py-3">Strike</th>
                                <th className="px-4 py-3">Type</th>
                                <th className="px-4 py-3">LTP</th>
                                <th className="px-4 py-3">Bid</th>
                                <th className="px-4 py-3">Ask</th>
                                <th className="px-4 py-3">OI</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-zinc-800">
                            {filteredContracts.map((contract, index) => (
                                <tr
                                    key={`${contract.symbol}-${contract.strike}-${contract.type}-${index}`}
                                    className="transition hover:bg-zinc-800/40"
                                >
                                    <td className="px-4 py-3 font-medium text-white">
                                        {contract.symbol}
                                    </td>

                                    <td className="px-4 py-3 text-zinc-300">
                                        {formatNumber(contract.strike)}
                                    </td>

                                    <td className="px-4 py-3">
                                        <span
                                            className={`rounded-md px-2 py-1 text-xs font-medium ${
                                                contract.type === "CE"
                                                    ? "bg-green-500/10 text-green-400"
                                                    : "bg-red-500/10 text-red-400"
                                            }`}
                                        >
                                            {contract.type}
                                        </span>
                                    </td>

                                    <td className="px-4 py-3 text-white">
                                        {formatPrice(contract.ltp)}
                                    </td>

                                    <td className="px-4 py-3 text-zinc-300">
                                        {formatPrice(contract.bid)}
                                    </td>

                                    <td className="px-4 py-3 text-zinc-300">
                                        {formatPrice(contract.ask)}
                                    </td>

                                    <td className="px-4 py-3 text-zinc-300">
                                        {formatNumber(contract.oi)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default OptionChainContracts;
