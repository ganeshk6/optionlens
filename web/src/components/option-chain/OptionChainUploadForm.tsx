
"use client";

import { useState } from "react";
import { Upload, CheckCircle2, AlertCircle } from "lucide-react";

import CsvUpload from "./CsvUpload";

import {
    uploadOptionChain,
    getOptionChain,
} from "@/features/option-chain/optionChainThunk";

import {
    clearUploadError,
    clearUploadResult,
} from "@/features/option-chain/optionChainSlice";

import { useAppDispatch, useAppSelector } from "@/store/hooks";

const OptionChainUploadForm = () => {
    const dispatch = useAppDispatch();

    const { isUploading, uploadResult, error } = useAppSelector(
        (state) => state.optionChain
    );

    const [file, setFile] = useState<File | null>(null);
    const [underlying, setUnderlying] = useState("NIFTY");
    const [expiry, setExpiry] = useState("");
    const [spotPrice, setSpotPrice] = useState("");
    const [lotSize, setLotSize] = useState("");
    const [snapshotAt, setSnapshotAt] = useState("");
    const [validationError, setValidationError] = useState<string | null>(null);

    const handleUpload = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setValidationError(null);

        if (!file) {
            setValidationError("Please select a CSV file.");
            return;
        }

        const parsedSpotPrice = Number(spotPrice);
        const parsedLotSize = Number(lotSize);
        const parsedSnapshotAt = new Date(snapshotAt);

        if (!Number.isFinite(parsedSpotPrice) || parsedSpotPrice <= 0) {
            setValidationError("Spot price must be greater than zero.");
            return;
        }

        if (
            !Number.isInteger(parsedLotSize) ||
            parsedLotSize <= 0
        ) {
            setValidationError("Lot size must be a positive integer.");
            return;
        }

        if (!snapshotAt || Number.isNaN(parsedSnapshotAt.getTime())) {
            setValidationError("Please select a valid snapshot date and time.");
            return;
        }

        try {
            await dispatch(
                uploadOptionChain({
                    file,
                    underlying,
                    expiry,
                    spotPrice: parsedSpotPrice,
                    lotSize: parsedLotSize,
                    snapshotAt: parsedSnapshotAt.toISOString(),
                })
            ).unwrap();

            // Reset form after successful upload
            setFile(null);
            setExpiry("");
            setSpotPrice("");
            setLotSize("");
            setSnapshotAt("");

            // Refresh uploaded snapshots
            dispatch(getOptionChain());
        } catch {
            // Redux state handles the upload error.
        }
    };

    const handleFileSelect = (selectedFile: File | null) => {
        setFile(selectedFile);
        setValidationError(null);
        dispatch(clearUploadError());
        dispatch(clearUploadResult());
    };

    return (
        <form onSubmit={handleUpload} className="space-y-6">
            <CsvUpload onFileSelect={handleFileSelect} />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                    <label
                        htmlFor="underlying"
                        className="mb-2 block text-sm text-zinc-300"
                    >
                        Underlying
                    </label>

                    <select
                        id="underlying"
                        value={underlying}
                        onChange={(e) => setUnderlying(e.target.value)}
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                    >
                        <option value="NIFTY">NIFTY</option>
                        <option value="BANKNIFTY">BANKNIFTY</option>
                        <option value="FINNIFTY">FINNIFTY</option>
                    </select>
                </div>

                <div>
                    <label
                        htmlFor="expiry"
                        className="mb-2 block text-sm text-zinc-300"
                    >
                        Expiry Date
                    </label>

                    <input
                        id="expiry"
                        type="date"
                        required
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                    />
                </div>

                <div>
                    <label
                        htmlFor="spotPrice"
                        className="mb-2 block text-sm text-zinc-300"
                    >
                        Spot Price
                    </label>

                    <input
                        id="spotPrice"
                        type="number"
                        min="0.01"
                        step="any"
                        required
                        value={spotPrice}
                        onChange={(e) => setSpotPrice(e.target.value)}
                        placeholder="e.g. 26000"
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                    />
                </div>

                <div>
                    <label
                        htmlFor="lotSize"
                        className="mb-2 block text-sm text-zinc-300"
                    >
                        Lot Size
                    </label>

                    <input
                        id="lotSize"
                        type="number"
                        min="1"
                        step="1"
                        required
                        value={lotSize}
                        onChange={(e) => setLotSize(e.target.value)}
                        placeholder="e.g. 65"
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                    />
                </div>

                <div>
                    <label
                        htmlFor="snapshotAt"
                        className="mb-2 block text-sm text-zinc-300"
                    >
                        Snapshot Date & Time
                    </label>

                    <input
                        id="snapshotAt"
                        type="datetime-local"
                        required
                        value={snapshotAt}
                        onChange={(e) => setSnapshotAt(e.target.value)}
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                    />
                </div>
            </div>

            {(validationError || error) && (
                <div className="flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400">
                    <AlertCircle size={17} className="mt-0.5 shrink-0" />

                    <div className="flex-1">
                        {validationError || error}
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setValidationError(null);
                            dispatch(clearUploadError());
                        }}
                        className="text-xs underline"
                    >
                        Dismiss
                    </button>
                </div>
            )}

            {uploadResult && (
                <div className="space-y-3 rounded-lg border border-green-500/20 bg-green-500/5 p-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-green-400">
                        <CheckCircle2 size={18} />
                        Option chain upload completed!
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        <div>
                            <p className="text-xs text-zinc-400">Total Rows</p>
                            <p className="mt-1 font-semibold text-white">
                                {uploadResult.totalRows}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-zinc-400">
                                Successful
                            </p>
                            <p className="mt-1 font-semibold text-green-400">
                                {uploadResult.successfulRows}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-zinc-400">Rejected</p>
                            <p className="mt-1 font-semibold text-red-400">
                                {uploadResult.failedRows}
                            </p>
                        </div>
                    </div>

                    {uploadResult.errors.length > 0 && (
                        <div className="space-y-2 border-t border-zinc-800 pt-3">
                            <p className="text-sm font-medium text-red-400">
                                CSV Validation Errors
                            </p>

                            <div className="max-h-48 space-y-2 overflow-y-auto">
                                {uploadResult.errors.map((item, index) => (
                                    <div
                                        key={`${item.row}-${index}`}
                                        className="rounded-lg bg-zinc-950/70 p-3 text-xs"
                                    >
                                        <p className="font-medium text-zinc-200">
                                            Row {item.row}
                                        </p>

                                        {item.errors.map((message, errorIndex) => (
                                            <p
                                                key={errorIndex}
                                                className="mt-1 text-red-400"
                                            >
                                                • {message}
                                            </p>
                                        ))}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            <button
                type="submit"
                disabled={!file || isUploading}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
                <Upload size={17} />
                {isUploading ? "Uploading..." : "Upload Option Chain"}
            </button>
        </form>
    );
};

export default OptionChainUploadForm;
