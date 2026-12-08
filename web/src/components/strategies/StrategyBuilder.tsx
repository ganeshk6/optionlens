
"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { getOptionChain } from "@/features/option-chain/optionChainThunk";
import {
    createStrategy,
    getStrategyPresets,
} from "@/features/strategies/strategyThunk";

import type {
    StrategyPreset,
} from "@/features/strategies/strategy.types";

type OptionType = "CALL" | "PUT";
type PositionSide = "BUY" | "SELL";

interface StrategyLeg {
    id: number;
    optionType: OptionType;
    side: PositionSide;
    strike: string;
    lots: string;
    entryPrice: string;
}

const createEmptyLeg = (id: number): StrategyLeg => ({
    id,
    optionType: "CALL",
    side: "BUY",
    strike: "",
    lots: "1",
    entryPrice: "",
});

const StrategyBuilder = () => {
    
    const dispatch = useAppDispatch();

    const { allOptionChains, optionChains, isFetching, error } = useAppSelector(
        (state) => state.optionChain
    );

    const {
        presets,
        isFetchingPresets,
        isCreating,
        error: strategyError,
    } = useAppSelector((state) => state.strategies);

    const [selectedPreset, setSelectedPreset] = useState<string>("");

    const [selectedSnapshotId, setSelectedSnapshotId] = useState("");
    const [validationError, setValidationError] = useState<string | null>(null);
    const [strategyName, setStrategyName] = useState("");
    const [strategyDescription, setStrategyDescription] = useState("");
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const [legs, setLegs] = useState<StrategyLeg[]>([
        createEmptyLeg(1),
    ]);

    useEffect(() => {
        if (allOptionChains.length === 0) {
            dispatch(getOptionChain());
        }
    }, [dispatch, allOptionChains.length]);

    useEffect(() => {
        dispatch(getStrategyPresets());
    }, [dispatch]);

    const selectedSnapshot = allOptionChains.find(
        (snapshot) => snapshot._id === selectedSnapshotId
    );

    const getAvailableStrikes = (optionType: OptionType) => {
        if (!selectedSnapshot) return [];

        return Array.from(
            new Set(
                selectedSnapshot.contracts
                    .filter(
                        (contract) =>
                            contract.type ===
                            (optionType === "CALL" ? "CE" : "PE")
                    )
                    .map((contract) => contract.strike)
            )
        ).sort((a, b) => a - b);
    };

    const generatePresetLegs = (preset: StrategyPreset) => {
        if (!selectedSnapshot) {
            setValidationError("Please select an option chain first.");
            return;
        }

        const generatedLegs: StrategyLeg[] = [];

        for (const [index, presetLeg] of preset.legs.entries()) {

            const strikes = getAvailableStrikes(presetLeg.optionType);

            if (strikes.length === 0) {
                setValidationError(
                    `No ${presetLeg.optionType} strikes available in this option chain.`
                );
                return;
            }
            const atmIndex = strikes.reduce(
                (closestIndex, strike, currentIndex) => {
                    const currentDifference = Math.abs(
                        strike - selectedSnapshot.spotPrice
                    );

                    const closestDifference = Math.abs(
                        strikes[closestIndex] - selectedSnapshot.spotPrice
                    );

                    return currentDifference < closestDifference
                        ? currentIndex
                        : closestIndex;
                },
                0
            );

            const strikeIndex = atmIndex + presetLeg.strikeOffset;
            const strike = strikes[strikeIndex];

            if (strike === undefined) {
                setValidationError(
                    `Not enough strikes available for ${preset.name}.`
                );
                return;
            }

            const contract = selectedSnapshot.contracts.find(
                (item) =>
                    item.strike === strike &&
                    item.type ===
                        (presetLeg.optionType === "CALL" ? "CE" : "PE")
            );

            if (
                typeof contract?.ltp !== "number" ||
                !Number.isFinite(contract.ltp)
            ) {
                setValidationError(
                    `Valid LTP not found for ${strike} ${presetLeg.optionType}.`
                );
                return;
            }

            generatedLegs.push({
                id: Date.now() + index,
                optionType: presetLeg.optionType,
                side: presetLeg.side,
                strike: String(strike),
                lots: String(presetLeg.lots),
                entryPrice: String(contract.ltp),
            });
        }

        setLegs(generatedLegs);
        setValidationError(null);
    };

    const addLeg = () => {
        if (legs.length >= 4) return;

        setValidationError(null);

        setLegs((current) => [
            ...current,
            createEmptyLeg(Date.now()),
        ]);
    };

    const removeLeg = (id: number) => {
        setValidationError(null);

        setLegs((current) =>
            current.filter((leg) => leg.id !== id)
        );
    };

    const updateLeg = (
        id: number,
        field: keyof Omit<StrategyLeg, "id">,
        value: string
    ) => {
        setValidationError(null);
        setLegs((current) =>
            current.map((leg) => {
                if (leg.id !== id) return leg;

                if (field === "optionType") {
                    return {
                        ...leg,
                        optionType: value as OptionType,
                        strike: "",
                        entryPrice: "",
                    };
                }

                if (field === "strike") {
                    const contract = selectedSnapshot?.contracts.find(
                        (item) =>
                            item.strike === Number(value) &&
                            item.type ===
                                (leg.optionType === "CALL" ? "CE" : "PE")
                    );

                    return {
                        ...leg,
                        strike: value,
                        entryPrice:
                            typeof contract?.ltp === "number" &&
                            Number.isFinite(contract.ltp)
                                ? String(contract.ltp)
                                : "",
                    };
                }

                return {
                    ...leg,
                    [field]: value,
                };
            })
        );
    };

    const validateStrategy = (): string | null => {
        if (!strategyName.trim()) {
            return "Please enter a strategy name.";
        }

        if (strategyName.trim().length < 3) {
            return "Strategy name must be at least 3 characters.";
        }
        
        if (!selectedSnapshot) {
            return "Please select an option chain snapshot.";
        }

        if (legs.length === 0 || legs.length > 4) {
            return "Strategy must contain between 1 and 4 legs.";
        }

        for (const [index, leg] of legs.entries()) {
            if (!leg.strike) {
                return `Please select a strike price for Leg ${index + 1}.`;
            }

            const lots = Number(leg.lots);

            if (
                !leg.lots.trim() ||
                !Number.isFinite(lots) ||
                !Number.isInteger(lots) ||
                lots <= 0
            ) {
                return `Please enter a valid positive whole number of lots for Leg ${index + 1}.`;
            }

            const entryPrice = Number(leg.entryPrice);

            if (
                !leg.entryPrice.trim() ||
                !Number.isFinite(entryPrice) ||
                entryPrice < 0
            ) {
                return `Valid option price not found for Leg ${index + 1}.`;
            }
        }

        return null;
    };

    const handleCreateStrategy = async () => {
        const error = validateStrategy();

        setValidationError(error);
        setSuccessMessage(null);

        if (error || !selectedSnapshot) return;

        try {
            const response = await dispatch(
                createStrategy({
                    name: strategyName.trim(),
                    ...(strategyDescription.trim() && {
                        description: strategyDescription.trim(),
                    }),
                    snapshotId: selectedSnapshot._id,
                    legs: legs.map((leg) => ({
                        optionType: leg.optionType,
                        side: leg.side,
                        strike: Number(leg.strike),
                        lots: Number(leg.lots),
                    })),
                })
            ).unwrap();

            setSuccessMessage(
                response.message || "Strategy created successfully!"
            );

            setStrategyName("");
            setStrategyDescription("");
            setSelectedPreset("");
            setLegs([createEmptyLeg(Date.now())]);
        } catch {
            // Error is already stored in Redux state.
        }
    };

    return (
        <section className="mt-8 space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-semibold text-white">
                        Strategy Builder
                    </h2>

                    <p className="mt-1 text-sm text-zinc-400">
                        Configure your option strategy legs.
                    </p>
                </div>

                <span className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-300">
                    {legs.length} / 4 Legs
                </span>
            </div>

            {/* Strategy Information */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 sm:p-5">
                <h3 className="font-semibold text-white">
                    Strategy Information
                </h3>

                <p className="mt-1 text-sm text-zinc-400">
                    Give your strategy a name and optional description.
                </p>

                <div className="mt-4 space-y-4">
                    <div>
                        <label className="mb-2 block text-sm text-zinc-400">
                            Strategy Name *
                        </label>

                        <input
                            type="text"
                            value={strategyName}
                            onChange={(event) => {
                                setStrategyName(event.target.value);
                                setValidationError(null);
                            }}
                            placeholder="e.g. NIFTY Bull Call Spread"
                            maxLength={100}
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm text-zinc-400">
                            Description (Optional)
                        </label>

                        <textarea
                            value={strategyDescription}
                            onChange={(event) =>
                                setStrategyDescription(event.target.value)
                            }
                            placeholder="Describe your trading strategy..."
                            rows={3}
                            maxLength={500}
                            className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                        />

                        <p className="mt-1 text-right text-xs text-zinc-500">
                            {strategyDescription.length}/500
                        </p>
                    </div>
                </div>
            </div>

            {/* Option Chain Selection */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 sm:p-5">
                <h3 className="font-semibold text-white">
                    Select Option Chain
                </h3>

                <p className="mt-1 text-sm text-zinc-400">
                    Choose an uploaded snapshot for your strategy.
                </p>

                <select
                    value={selectedSnapshotId}
                    onChange={(event) => {
                        setValidationError(null);
                        setSelectedSnapshotId(event.target.value);

                        setLegs((current) =>
                            current.map((leg) => ({
                                ...leg,
                                strike: "",
                                entryPrice: "",
                            }))
                        );
                    }}
                    disabled={isFetching}
                    className="mt-4 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"
                >
                    <option value="">
                        {isFetching
                            ? "Loading option chains..."
                            : "Select an option chain"}
                    </option>

                    {allOptionChains.map((snapshot) => (
                        <option key={snapshot._id} value={snapshot._id}>
                            {snapshot.underlying} -{" "}
                            {new Date(snapshot.expiry).toLocaleDateString("en-IN")}
                        </option>
                    ))}
                </select>

                {error && (
                    <p className="mt-2 text-sm text-red-400">
                        {error}
                    </p>
                )}

                {selectedSnapshot && (
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                        <div className="rounded-lg bg-zinc-800/60 p-3">
                            <p className="text-xs text-zinc-400">Underlying</p>
                            <p className="mt-1 font-semibold text-white">
                                {selectedSnapshot.underlying}
                            </p>
                        </div>

                        <div className="rounded-lg bg-zinc-800/60 p-3">
                            <p className="text-xs text-zinc-400">Spot Price</p>
                            <p className="mt-1 font-semibold text-white">
                                ₹{selectedSnapshot.spotPrice.toLocaleString("en-IN")}
                            </p>
                        </div>

                        <div className="rounded-lg bg-zinc-800/60 p-3">
                            <p className="text-xs text-zinc-400">Lot Size</p>
                            <p className="mt-1 font-semibold text-white">
                                {selectedSnapshot.lotSize}
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Strategy Presets */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 sm:p-5">
                <h3 className="font-semibold text-white">
                    Strategy Presets
                </h3>

                <p className="mt-1 text-sm text-zinc-400">
                    Choose a predefined strategy template.
                </p>

                <select
                    value={selectedPreset}
                    onChange={(event) => {
                        const presetId = event.target.value;

                        setSelectedPreset(presetId);
                        setValidationError(null);

                        if (!presetId) return;

                        const preset = presets.find(
                            (item) => item.id === presetId
                        );

                        if (preset) {
                            generatePresetLegs(preset);
                        }
                    }}
                    disabled={isFetchingPresets || !selectedSnapshot}
                    className="mt-4 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"
                >
                    <option value="">
                        {!selectedSnapshot
                            ? "Select option chain first"
                            : isFetchingPresets
                            ? "Loading presets..."
                            : "Select a strategy preset"}
                    </option>

                    {presets.map((preset) => (
                        <option key={preset.id} value={preset.id}>
                            {preset.name}
                        </option>
                    ))}
                </select>

                {presets.find((preset) => preset.id === selectedPreset) && (
                    <p className="mt-3 text-sm text-zinc-400">
                        {
                            presets.find(
                                (preset) => preset.id === selectedPreset
                            )?.description
                        }
                    </p>
                )}
            </div>

            {/* Strategy Legs */}
            <div className="space-y-4">
                {legs.map((leg, index) => (
                    <div
                        key={leg.id}
                        className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 sm:p-5"
                    >
                        <div className="mb-5 flex items-center justify-between">
                            <h3 className="font-medium text-white">
                                Leg {index + 1}
                            </h3>

                            <button
                                type="button"
                                onClick={() => removeLeg(leg.id)}
                                disabled={legs.length === 1}
                                className="rounded-lg p-2 text-zinc-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-30"
                                aria-label={`Remove leg ${index + 1}`}
                            >
                                <Trash2 size={17} />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {/* Option Type */}
                            <div>
                                <label className="mb-2 block text-sm text-zinc-400">
                                    Option Type
                                </label>

                                <select
                                    value={leg.optionType}
                                    onChange={(event) =>
                                        updateLeg(
                                            leg.id,
                                            "optionType",
                                            event.target.value
                                        )
                                    }
                                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                                >
                                    <option value="CALL">CALL</option>
                                    <option value="PUT">PUT</option>
                                </select>
                            </div>

                            {/* Position */}
                            <div>
                                <label className="mb-2 block text-sm text-zinc-400">
                                    Position
                                </label>

                                <select
                                    value={leg.side}
                                    onChange={(event) =>
                                        updateLeg(
                                            leg.id,
                                            "side",
                                            event.target.value
                                        )
                                    }
                                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                                >
                                    <option value="BUY">BUY</option>
                                    <option value="SELL">SELL</option>
                                </select>
                            </div>

                            {/* Strike Price */}
                            <div>
                                <label className="mb-2 block text-sm text-zinc-400">
                                    Strike Price
                                </label>

                                <select
                                    value={leg.strike}
                                    onChange={(event) =>
                                        updateLeg(leg.id, "strike", event.target.value)
                                    }
                                    disabled={!selectedSnapshot}
                                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500 disabled:opacity-50"
                                >
                                    <option value="">
                                        {!selectedSnapshot
                                            ? "Select option chain first"
                                            : getAvailableStrikes(leg.optionType).length === 0
                                            ? "No strikes available"
                                            : "Select strike price"}
                                    </option>

                                    {getAvailableStrikes(leg.optionType).map((strike) => (
                                        <option key={strike} value={strike}>
                                            {strike.toLocaleString("en-IN")}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Lots */}
                            <div>
                                <label className="mb-2 block text-sm text-zinc-400">
                                    Lots
                                </label>

                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={leg.lots}
                                    onChange={(event) =>
                                        updateLeg(
                                            leg.id,
                                            "lots",
                                            event.target.value
                                        )
                                    }
                                    className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                                />
                            </div>

                            {/* Entry Price */}
                            <div>
                                <label className="mb-2 block text-sm text-zinc-400">
                                    Entry Price
                                </label>

                                <input
                                    type="number"
                                    value={leg.entryPrice}
                                    readOnly
                                    placeholder="Select strike first"
                                    className="w-full cursor-not-allowed rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-400 outline-none"
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Add Leg */}
            <button
                type="button"
                onClick={addLeg}
                disabled={legs.length >= 4}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-700 px-4 py-3 text-sm font-medium text-zinc-300 transition hover:border-blue-500 hover:bg-blue-500/5 hover:text-blue-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
                <Plus size={17} />
                Add Strategy Leg
            </button>

            {legs.length >= 4 && (
                <p className="text-center text-xs text-amber-400">
                    Maximum 4 legs allowed per strategy.
                </p>
            )}

            {validationError && (
                <p className="mb-3 text-sm text-red-400">
                    {validationError}
                </p>
            )}

            {strategyError && (
                <p className="text-sm text-red-400">
                    {strategyError}
                </p>
            )}

            {successMessage && (
                <p className="text-sm text-emerald-400">
                    {successMessage}
                </p>
            )}

            <button
                type="button"
                onClick={handleCreateStrategy}
                disabled={isCreating}
                className="w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {isCreating ? "Saving Strategy..." : "Save Strategy"}
            </button>
        </section>
    );
};

export default StrategyBuilder;