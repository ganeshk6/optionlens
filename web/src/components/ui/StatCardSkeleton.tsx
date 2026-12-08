
const StatCardSkeleton = () => {
    return (
        <div className="animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
            <div className="flex items-start justify-between">
                <div className="space-y-3">
                    <div className="h-3 w-28 rounded bg-zinc-800" />
                    <div className="h-8 w-16 rounded bg-zinc-800" />
                </div>

                <div className="h-11 w-11 rounded-lg bg-zinc-800" />
            </div>

            <div className="mt-5 h-3 w-40 rounded bg-zinc-800" />
        </div>
    );
};

export default StatCardSkeleton;
