
"use client";

import DashboardHeader from "@/components/layout/DashboardHeader";
import OptionChainUploadForm from "@/components/option-chain/OptionChainUploadForm";
import OptionChainList from "@/components/option-chain/OptionChainList";

const OptionChainPage = () => {
    return (
        <div className="min-h-screen p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl">
                <DashboardHeader
                    title="Option Chain"
                    description="Upload and manage your option chain data."
                />

                {/* Upload Section */}
                <section className="mt-8">
                    <div className="mb-5">
                        <h2 className="text-xl font-semibold text-white">
                            Upload Option Chain
                        </h2>

                        <p className="mt-1 text-sm text-zinc-400">
                            Upload your option chain CSV with the required metadata.
                        </p>
                    </div>

                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 sm:p-6">
                        <OptionChainUploadForm />
                    </div>
                </section>

                {/* Uploaded Snapshots */}
                <OptionChainList />
            </div>
        </div>
    );
};

export default OptionChainPage;
