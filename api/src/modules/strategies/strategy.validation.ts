
import { z } from "zod";

const strategyLegSchema = z.object({
    optionType: z.enum(["CALL", "PUT"]),
    side: z.enum(["BUY", "SELL"]),
    strike: z.coerce.number().positive("Strike must be greater than 0"),
    lots: z.coerce.number().int().min(1, "At least 1 lot is required"),
});

export const createStrategySchema = z.object({
    name: z.string().trim().min(2, "Strategy name is required"),
    description: z.string().trim().optional(),
    snapshotId: z.string().regex(
        /^[a-f\d]{24}$/i,
        "Invalid option chain snapshot ID"
    ),
    legs: z.array(strategyLegSchema).min(1).max(4),
});

export const analyzeStrategySchema = z.object({
    snapshotId: z
        .string()
        .regex(/^[a-f\d]{24}$/i, "Invalid option chain snapshot ID"),

    strategyId: z.coerce.number().int().positive().optional(),

    legs: z
        .array(strategyLegSchema)
        .min(1, "At least one strategy leg is required")
        .max(4, "Maximum 4 strategy legs are allowed"),
});

export type AnalyzeStrategyInput = z.infer<typeof analyzeStrategySchema>;
export type CreateStrategyInput = z.infer<typeof createStrategySchema>;
