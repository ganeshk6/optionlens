
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";

interface EmptyStateProps {
    title: string;
    description: string;
    actionLabel: string;
    actionHref: string;
    icon: LucideIcon;
}

const EmptyState = ({
    title,
    description,
    actionLabel,
    actionHref,
    icon: Icon,
}: EmptyStateProps) => {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 px-5 py-12 text-center">
            <div className="rounded-xl bg-blue-500/10 p-4 text-blue-400">
                <Icon size={28} strokeWidth={1.7} />
            </div>

            <h3 className="mt-5 text-lg font-semibold text-white">
                {title}
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-400">
                {description}
            </p>

            <Link
                href={actionHref}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500"
            >
                {actionLabel}
                <ArrowRight size={16} />
            </Link>
        </div>
    );
};

export default EmptyState;