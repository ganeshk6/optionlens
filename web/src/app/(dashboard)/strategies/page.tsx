
import DashboardHeader from "@/components/layout/DashboardHeader";
import StrategyBuilder from "@/components/strategies/StrategyBuilder";
import SavedStrategies from "@/components/strategies/SavedStrategies";

const StrategiesPage = () => {
    return (
        <div className="min-h-screen p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl">
                <DashboardHeader
                    title="Strategies"
                    description="Create, manage and analyze your options trading strategies."
                />

                <StrategyBuilder />

                <SavedStrategies />
            </div>
        </div>
    );
};

export default StrategiesPage;
