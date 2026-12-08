import { z } from "zod";

export const optionContractSchema = z.object({
    symbol: z.string().trim().min(1, "Symbol is required"),
    expiry: z.string().trim().min(1, "Expiry is required"),
    strike: z.coerce.number().positive("Strike must be greater than 0"),
    type: z.enum(["CE", "PE"], {
        message: "Type must be either 'CE' or 'PE'",
    }),
    ltp: z.coerce.number().min(0, "LTP cannot be negative"),
    bid: z.coerce.number().min(0, "Bid cannot be negative"),
    ask: z.coerce.number().min(0, "Ask cannot be negative"),
    oi: z.coerce.number().int().min(0, "OI cannot be negative"),
})
.refine((data) => data.bid <= data.ask, {
    message: "Bid cannot be greater than Ask",
    path: ["bid"],
});

export const optionChainMetadataSchema = z.object({
    underlying: z.string().trim().min(1, "Underlying is required"),
    expiry: z.coerce.date(),
    spotPrice: z.coerce.number().positive("Spot price must be greater than 0"),
    lotSize: z.coerce.number().int().positive("Lot size must be greater than 0"),
    snapshotAt: z.coerce.date(),
});

export type OptionContractInput = z.infer<typeof optionContractSchema>;
export type OptionChainMetadataInput = z.infer<typeof optionChainMetadataSchema>;