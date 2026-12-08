
const OptionChainCardSkeleton = () => {
    return (
        <div className="animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
                <div className="space-y-2">
                    <div className="h-5 w-28 rounded bg-zinc-800" />
                    <div className="h-3 w-36 rounded bg-zinc-800" />
                </div>

                <div className="h-6 w-24 rounded-md bg-zinc-800" />
            </div>

            {/* Metrics */}
            <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <div className="h-3 w-20 rounded bg-zinc-800" />
                    <div className="h-5 w-24 rounded bg-zinc-800" />
                </div>

                <div className="space-y-2">
                    <div className="h-3 w-16 rounded bg-zinc-800" />
                    <div className="h-5 w-12 rounded bg-zinc-800" />
                </div>
            </div>

            {/* CE / PE */}
            <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="h-20 rounded-lg bg-zinc-800/70" />
                <div className="h-20 rounded-lg bg-zinc-800/70" />
            </div>

            {/* Footer */}
            <div className="mt-5 flex justify-between border-t border-zinc-800 pt-4">
                <div className="h-3 w-32 rounded bg-zinc-800" />
                <div className="h-3 w-20 rounded bg-zinc-800" />
            </div>
        </div>
    );
};

export default OptionChainCardSkeleton;
