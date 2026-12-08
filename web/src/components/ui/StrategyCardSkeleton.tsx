
const StrategyCardSkeleton = () => {
    return (
        <div className="animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-lg bg-zinc-800" />

                    <div className="space-y-2">
                        <div className="h-4 w-32 rounded bg-zinc-800" />
                        <div className="h-3 w-16 rounded bg-zinc-800" />
                    </div>
                </div>

                <div className="h-8 w-8 rounded-lg bg-zinc-800" />
            </div>

            {/* Description */}
            <div className="mt-5 space-y-2">
                <div className="h-3 w-full rounded bg-zinc-800" />
                <div className="h-3 w-3/4 rounded bg-zinc-800" />
            </div>

            {/* Footer */}
            <div className="mt-5 border-t border-zinc-800 pt-3">
                <div className="h-3 w-28 rounded bg-zinc-800" />
            </div>
        </div>
    );
};

export default StrategyCardSkeleton;
