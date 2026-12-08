
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { RefreshCw, X, Filter, RotateCcw } from "lucide-react";

import { getOptionChain } from "@/features/option-chain/optionChainThunk";
import type { OptionChainSnapshot } from "@/features/option-chain/optionChain.api";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

import OptionChainCard from "./OptionChainCard";
import OptionChainContracts from "./OptionChainContracts";
import OptionChainStatistics from "./OptionChainStatistics";
import OptionChainCardSkeleton from "./OptionChainCardSkeleton";

interface OptionChainFilters {
    underlying: string;
    expiry: string;
}

const initialFilters: OptionChainFilters = {
    underlying: "",
    expiry: "",
};

const OptionChainList = () => {
    const dispatch = useAppDispatch();

    const [selectedSnapshot, setSelectedSnapshot] =
        useState<OptionChainSnapshot | null>(null);

    const [filters, setFilters] =
        useState<OptionChainFilters>(initialFilters);

    const [appliedFilters, setAppliedFilters] =
        useState<OptionChainFilters>(initialFilters);

    const { allOptionChains, optionChains, isFetching, error } = useAppSelector(
        (state) => state.optionChain
    );

    const availableUnderlyings = Array.from(
        new Set(
            allOptionChains.map((snapshot) => snapshot.underlying)
        )
    ).sort();

    useEffect(() => {
        dispatch(getOptionChain());
    }, [dispatch]);

    const handleApplyFilters = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setAppliedFilters(filters);
        setSelectedSnapshot(null);

        dispatch(
            getOptionChain({
                underlying: filters.underlying || undefined,
                expiry: filters.expiry || undefined,
            })
        );
    };

    const handleClearFilters = () => {
        setFilters(initialFilters);
        setAppliedFilters(initialFilters);
        setSelectedSnapshot(null);

        dispatch(getOptionChain());
    };

    const handleRefresh = () => {
        dispatch(
            getOptionChain({
                underlying: appliedFilters.underlying || undefined,
                expiry: appliedFilters.expiry || undefined,
            })
        );

        setSelectedSnapshot(null);
    };

    return (
        <section className="mt-10">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-semibold text-white">
                        Uploaded Option Chains
                    </h2>
                    <p className="mt-1 text-sm text-zinc-400">
                        View and filter your uploaded option-chain snapshots.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={isFetching}
                    className="flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={isFetching ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Filters */}
            <form
                onSubmit={handleApplyFilters}
                className="mb-6 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4"
            >
                <div className="mb-4 flex items-center gap-2">
                    <Filter size={17} className="text-blue-400" />
                    <h3 className="text-sm font-semibold text-white">
                        Filter Option Chains
                    </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
                    <div>
                        <label
                            htmlFor="underlying-filter"
                            className="mb-2 block text-xs font-medium text-zinc-400"
                        >
                            Underlying
                        </label>

                        <select
                            id="underlying-filter"
                            value={filters.underlying}
                            onChange={(event) =>
                                setFilters((current) => ({
                                    ...current,
                                    underlying: event.target.value,
                                }))
                            }
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                        >
                            <option value="">All Underlyings</option>

                            {availableUnderlyings.map((underlying) => (
                                <option key={underlying} value={underlying}>
                                    {underlying}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label
                            htmlFor="expiry-filter"
                            className="mb-2 block text-xs font-medium text-zinc-400"
                        >
                            Expiry Date
                        </label>

                        <input
                            id="expiry-filter"
                            type="date"
                            value={filters.expiry}
                            onChange={(event) =>
                                setFilters((current) => ({
                                    ...current,
                                    expiry: event.target.value,
                                }))
                            }
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                        />
                    </div>

                    <div className="flex items-end gap-2">
                        <button
                            type="submit"
                            disabled={isFetching}
                            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-50"
                        >
                            <Filter size={15} />
                            Apply
                        </button>

                        <button
                            type="button"
                            onClick={handleClearFilters}
                            disabled={isFetching}
                            className="flex items-center justify-center gap-2 rounded-lg border border-zinc-700 px-3 py-2.5 text-sm text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-50"
                            title="Clear filters"
                        >
                            <RotateCcw size={15} />
                        </button>
                    </div>
                </div>
            </form>

            {/* Active Filters */}
            {(appliedFilters.underlying || appliedFilters.expiry) && (
                <div className="mb-5 flex flex-wrap items-center gap-2">
                    <span className="text-sm text-zinc-400">
                        Active filters:
                    </span>

                    {appliedFilters.underlying && (
                        <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
                            {appliedFilters.underlying}
                        </span>
                    )}

                    {appliedFilters.expiry && (
                        <span className="rounded-full border border-purple-500/20 bg-purple-500/10 px-3 py-1 text-xs font-medium text-purple-400">
                            Expiry: {appliedFilters.expiry}
                        </span>
                    )}
                </div>
            )}

            {isFetching && (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <OptionChainCardSkeleton key={index} />
                    ))}
                </div>
            )}

            {error && (
                <p className="mb-4 rounded-lg border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400">
                    {error}
                </p>
            )}

            {!isFetching && !error && optionChains.length === 0 && (
                <div className="rounded-xl border border-dashed border-zinc-700 px-5 py-12 text-center">
                    <p className="font-medium text-white">
                        No option chains found
                    </p>
                    <p className="mt-2 text-sm text-zinc-400">
                        Try changing your filters or upload a CSV file.
                    </p>
                </div>
            )}

            {optionChains.length > 0 && (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {optionChains.map((snapshot) => (
                        <OptionChainCard
                            key={snapshot._id}
                            snapshot={snapshot}
                            onClick={() => setSelectedSnapshot(snapshot)}
                        />
                    ))}
                </div>
            )}

            {selectedSnapshot && (
                <div className="mt-8 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h3 className="text-lg font-semibold text-white">
                                {selectedSnapshot.underlying} Contracts
                            </h3>
                            <p className="mt-1 text-sm text-zinc-400">
                                Selected snapshot details
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setSelectedSnapshot(null)}
                            className="flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
                        >
                            <X size={16} />
                            Close
                        </button>
                    </div>

                    <OptionChainStatistics
                        contracts={selectedSnapshot.contracts}
                    />

                    <OptionChainContracts
                        contracts={selectedSnapshot.contracts}
                    />
                </div>
            )}
        </section>
    );
};

export default OptionChainList;
