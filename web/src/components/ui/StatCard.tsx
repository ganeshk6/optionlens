
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
    title: string;
    value: string | number;
    description: string;
    icon: LucideIcon;
}

const StatCard = ({
    title,
    value,
    description,
    icon: Icon,
}: StatCardProps) => {
    return (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 transition hover:border-zinc-700">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-sm font-medium text-zinc-400">
                        {title}
                    </p>

                    <h3 className="mt-3 text-2xl font-bold text-white">
                        {value}
                    </h3>
                </div>

                <div className="rounded-lg bg-blue-500/10 p-3 text-blue-400">
                    <Icon size={21} strokeWidth={1.8} />
                </div>
            </div>

            <p className="mt-4 text-xs text-zinc-500">
                {description}
            </p>
        </div>
    );
};

export default StatCard;
