import { prisma } from "../../config/prisma.js";
import OptionChainSnapshot from "../option-chain/optionChain.model.js";
import type { CreateStrategyInput } from "./strategy.validation.js";
import { strategyPresets } from "./strategy.presets.js";
import { AppError } from "../../utils/AppError.js";

export const createStrategy = async (
    input: CreateStrategyInput,
    userId: number
) => {
    const snapshot = await OptionChainSnapshot.findOne({
        _id: input.snapshotId,
        uploadedBy: userId,
    }).lean();

    if (!snapshot) {
        throw new AppError("Option chain snapshot not found", 404);
    }

    const strategyLegs = input.legs.map((leg) => {
        const csvOptionType = leg.optionType === "CALL" ? "CE" : "PE";

        const contract = snapshot.contracts.find(
            (item) =>
                item.strike === leg.strike &&
                item.type === csvOptionType
        );

        if (!contract) {
            throw new AppError(
                `Contract not found for ${leg.strike} ${csvOptionType}`,
                400
            );
        }

        return {
            optionType: leg.optionType,
            side: leg.side,
            strike: contract.strike,
            lots: leg.lots,
            entryPrice: contract.ltp,
        };
    });

    const strategy = await prisma.strategy.create({
        data: {
            name: input.name,
            ...(input.description !== undefined && {
                description: input.description,
            }),
            userId,
            underlying: snapshot.underlying,
            expiry: snapshot.expiry,
            spotPrice: snapshot.spotPrice,
            lotSize: snapshot.lotSize,
            legs: {
                create: strategyLegs,
            },
        },
        include: {
            legs: true,
        },
    });

    return strategy;
};

export const getStrategies = async (userId: number) => {
    const strategies = await prisma.strategy.findMany({
        where: {
            userId,
        },
        include: {
            legs: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    return strategies;
};

export const getStrategyById = async (
    strategyId: number,
    userId: number
) => {
    const strategy = await prisma.strategy.findFirst({
        where: {
            id: strategyId,
            userId,
        },
        include: {
            legs: true,
        },
    });

    if (!strategy) {
        throw new AppError("Strategy not found", 404);
    }

    return strategy;
};

export const deleteStrategy = async (
    strategyId: number,
    userId: number
) => {
    const strategy = await prisma.strategy.findFirst({
        where: {
            id: strategyId,
            userId,
        },
    });

    if (!strategy) {
        throw new AppError("Strategy not found", 404);
    }

    await prisma.strategy.delete({
        where: {
            id: strategyId,
        },
    });

    return strategy;
};

export const getStrategyPresets = () => {
    return strategyPresets;
};