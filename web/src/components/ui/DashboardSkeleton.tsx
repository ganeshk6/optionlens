
import StatCardSkeleton from "@/components/ui/StatCardSkeleton";
import StrategyCardSkeleton from "@/components/ui/StrategyCardSkeleton";

const DashboardSkeleton = () => {
    return (
        <div className="animate-pulse">
            {/* Header */}
            <div className="flex flex-col gap-3 border-b border-zinc-800 pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-3">
                    <div className="h-8 w-40 rounded bg-zinc-800" />
                    <div className="h-4 w-64 max-w-full rounded bg-zinc-800" />
                </div>

                <div className="h-10 w-28 rounded-lg bg-zinc-800" />
            </div>

            {/* Stats */}
            <section className="mt-8">
                <div className="mb-5 space-y-2">
                    <div className="h-5 w-24 rounded bg-zinc-800" />
                    <div className="h-3 w-48 rounded bg-zinc-800" />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <StatCardSkeleton key={index} />
                    ))}
                </div>
            </section>

            {/* Recent Strategies */}
            <section className="mt-10">
                <div className="mb-5 space-y-2">
                    <div className="h-5 w-40 rounded bg-zinc-800" />
                    <div className="h-3 w-56 rounded bg-zinc-800" />
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, index) => (
                        <StrategyCardSkeleton key={index} />
                    ))}
                </div>
            </section>
        </div>
    );
};

export default DashboardSkeleton;
