import StrategyResultSnapshot from "./strategyResult.model.js";

export const getStrategyAnalysisResults = async (
    userId: number,
    strategyId?: number
) => {
    const results = await StrategyResultSnapshot.find({
        userId,
        ...(strategyId !== undefined && { strategyId }),
    })
        .sort({ calculatedAt: -1 })
        .limit(20)
        .lean();

    return results;
};