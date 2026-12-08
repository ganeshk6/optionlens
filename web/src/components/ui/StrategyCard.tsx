
import {
    ArrowUpRight,
    Layers,
} from "lucide-react";

interface StrategyCardProps {
    name: string;
    description: string;
    legs: number;
    createdAt: string;
    onClick?: () => void;
}

const StrategyCard = ({
    name,
    description,
    legs,
    createdAt,
    onClick,
}: StrategyCardProps) => {
    return (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 transition hover:border-zinc-700">
            <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-lg bg-blue-500/10 p-3 text-blue-400">
                        <Layers size={20} />
                    </div>

                    <div className="min-w-0">
                        <h3 className="truncate font-semibold text-white">
                            {name}
                        </h3>
                        <p className="mt-1 text-xs text-zinc-500">
                            {legs} {legs === 1 ? "Leg" : "Legs"}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onClick}
                    aria-label={`Open ${name}`}
                    className="rounded-lg p-2 text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
                >
                    <ArrowUpRight size={18} />
                </button>
            </div>

            <p className="mt-4 line-clamp-2 text-sm text-zinc-400">
                {description}
            </p>

            <div className="mt-5 border-t border-zinc-800 pt-3">
                <p className="text-xs text-zinc-500">
                    Created: {createdAt}
                </p>
            </div>
        </div>
    );
};

export default StrategyCard;
