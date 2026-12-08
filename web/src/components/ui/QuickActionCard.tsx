
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";

interface QuickActionCardProps {
    title: string;
    description: string;
    href: string;
    icon: LucideIcon;
}

const QuickActionCard = ({
    title,
    description,
    href,
    icon: Icon,
}: QuickActionCardProps) => {
    return (
        <Link
            href={href}
            className="group flex items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 transition hover:border-blue-500/50 hover:bg-zinc-900"
        >
            <div className="flex min-w-0 items-center gap-4">
                <div className="shrink-0 rounded-lg bg-blue-500/10 p-3 text-blue-400 transition group-hover:bg-blue-500/20">
                    <Icon size={21} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">
                    <h3 className="font-semibold text-white">
                        {title}
                    </h3>

                    <p className="mt-1 text-sm text-zinc-400">
                        {description}
                    </p>
                </div>
            </div>

            <ArrowUpRight
                size={19}
                className="shrink-0 text-zinc-500 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-blue-400"
            />
        </Link>
    );
};

export default QuickActionCard;
