
import mongoose, { Schema, Document, Model } from "mongoose";

interface IStrategyResultLeg {
    optionType: "CALL" | "PUT";
    side: "BUY" | "SELL";
    strike: number;
    lots: number;
    lotSize: number;
    entryPrice: number;
    impliedVolatility: number | null;
    delta: number | null;
    gamma: number | null;
    theta: number | null;
    vega: number | null;
}

interface IGreeks {
    delta: number;
    gamma: number;
    theta: number;
    vega: number;
}

interface IPayoffPoint {
    underlyingPrice: number;
    profitLoss: number;
}

interface ITheoreticalPnlPoint {
    underlyingPrice: number;
    profitLoss: number;
}

export interface IStrategyResultSnapshot extends Document {
    userId: number;
    strategyId?: number;
    underlying: string;
    expiry: Date;
    spotPrice: number;
    legs: IStrategyResultLeg[];
    maxProfit: number | "Unlimited";
    maxLoss: number | "Unlimited";
    breakevens: number[];
    netGreeks: IGreeks | null;
    payoffCurve: IPayoffPoint[];
    theoreticalPnlCurve: ITheoreticalPnlPoint[];
    calculatedAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

const strategyResultLegSchema = new Schema<IStrategyResultLeg>(
    {
        optionType: {
            type: String,
            enum: ["CALL", "PUT"],
            required: true,
        },
        side: {
            type: String,
            enum: ["BUY", "SELL"],
            required: true,
        },
        strike: {
            type: Number,
            required: true,
        },
        lots: {
            type: Number,
            required: true,
            min: 1,
        },
        lotSize: {
            type: Number,
            required: true,
            min: 1,
        },
        entryPrice: {
            type: Number,
            required: true,
            min: 0,
        },
        impliedVolatility: {
            type: Number,
            default: null,
        },
        delta: {
            type: Number,
            default: null,
        },
        gamma: {
            type: Number,
            default: null,
        },
        theta: {
            type: Number,
            default: null,
        },
        vega: {
            type: Number,
            default: null,
        },
    },
    { _id: false }
);

const greeksSchema = new Schema<IGreeks>(
    {
        delta: { type: Number, required: true },
        gamma: { type: Number, required: true },
        theta: { type: Number, required: true },
        vega: { type: Number, required: true },
    },
    { _id: false }
);

const payoffPointSchema = new Schema<IPayoffPoint>(
    {
        underlyingPrice: {
            type: Number,
            required: true,
        },
        profitLoss: {
            type: Number,
            required: true,
        },
    },
    { _id: false }
);

const theoreticalPnlPointSchema =
    new Schema<ITheoreticalPnlPoint>(
        {
            underlyingPrice: {
                type: Number,
                required: true,
            },
            profitLoss: {
                type: Number,
                required: true,
            },
        },
        { _id: false }
    );

const strategyResultSnapshotSchema =
    new Schema<IStrategyResultSnapshot>(
        {
            userId: {
                type: Number,
                required: true,
            },
            strategyId: {
                type: Number,
            },
            underlying: {
                type: String,
                required: true,
                uppercase: true,
                trim: true,
            },
            expiry: {
                type: Date,
                required: true,
            },
            spotPrice: {
                type: Number,
                required: true,
            },
            legs: {
                type: [strategyResultLegSchema],
                required: true,
            },
            maxProfit: {
                type: Schema.Types.Mixed,
                required: true,
            },
            maxLoss: {
                type: Schema.Types.Mixed,
                required: true,
            },
            breakevens: {
                type: [Number],
                default: [],
            },
            netGreeks: {
                type: greeksSchema,
                default: null,
            },
            payoffCurve: {
                type: [payoffPointSchema],
                default: [],
            },
            theoreticalPnlCurve: {
                type: [theoreticalPnlPointSchema],
                default: [],
            },
            calculatedAt: {
                type: Date,
                required: true,
            },
        },
        {
            timestamps: true,
        }
    );

strategyResultSnapshotSchema.index({
    userId: 1,
    strategyId: 1,
    calculatedAt: -1,
});

const StrategyResultSnapshot: Model<IStrategyResultSnapshot> =
    mongoose.model<IStrategyResultSnapshot>(
        "StrategyResultSnapshot",
        strategyResultSnapshotSchema
    );

export default StrategyResultSnapshot;
