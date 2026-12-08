
import type { OptionChainSnapshot } from "@/features/option-chain/optionChain.api";

import {
    CalendarDays,
    Layers,
    TrendingUp,
    Activity,
    ArrowUpRight,
    ArrowDownRight,
} from "lucide-react";

interface OptionChainCardProps {
    snapshot: OptionChainSnapshot;
    onClick?: () => void;
}

const OptionChainCard = ({
    snapshot,
    onClick,
}: OptionChainCardProps) => {
    const expiryDate = new Date(snapshot.expiry).toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }
    );

    const uploadedDate = new Date(snapshot.snapshotAt).toLocaleString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        }
    );

    const callContracts = snapshot.contracts.filter(
        (contract) => contract.type === "CE"
    ).length;

    const putContracts = snapshot.contracts.filter(
        (contract) => contract.type === "PE"
    ).length;

    return (
        <button
            type="button"
            onClick={onClick}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 text-left transition hover:border-blue-500/50 hover:bg-zinc-900"
        >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="text-lg font-semibold text-white">
                        {snapshot.underlying}
                    </h3>

                    <p className="mt-1 text-sm text-zinc-400">
                        Expiry: {expiryDate}
                    </p>
                </div>

                <span className="rounded-md bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
                    {snapshot.contracts.length} Contracts
                </span>
            </div>

            {/* Main Metrics */}
            <div className="mt-5 grid grid-cols-2 gap-4">
                <div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <TrendingUp size={14} />
                        Spot Price
                    </div>

                    <p className="mt-1 font-semibold text-white">
                        ₹{snapshot.spotPrice.toLocaleString("en-IN")}
                    </p>
                </div>

                <div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <Layers size={14} />
                        Lot Size
                    </div>

                    <p className="mt-1 font-semibold text-white">
                        {snapshot.lotSize}
                    </p>
                </div>
            </div>

            {/* CE / PE Breakdown */}
            <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-green-500/10 bg-green-500/5 p-3">
                    <div className="flex items-center gap-2 text-xs text-green-400">
                        <ArrowUpRight size={14} />
                        Call Options (CE)
                    </div>

                    <p className="mt-2 text-lg font-semibold text-white">
                        {callContracts}
                    </p>
                </div>

                <div className="rounded-lg border border-red-500/10 bg-red-500/5 p-3">
                    <div className="flex items-center gap-2 text-xs text-red-400">
                        <ArrowDownRight size={14} />
                        Put Options (PE)
                    </div>

                    <p className="mt-2 text-lg font-semibold text-white">
                        {putContracts}
                    </p>
                </div>
            </div>

            {/* Snapshot Information */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-800 pt-4 text-xs text-zinc-500">
                <div className="flex items-center gap-2">
                    <CalendarDays size={14} />
                    Snapshot: {uploadedDate}
                </div>

                <div className="flex items-center gap-1 text-blue-400">
                    <Activity size={14} />
                    View Details
                </div>
            </div>
        </button>
    );
};

export default OptionChainCard;
