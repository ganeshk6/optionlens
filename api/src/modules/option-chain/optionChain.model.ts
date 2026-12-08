import mongoose, {Schema, Document, Model} from "mongoose";

export interface IOptionContract {
    symbol: string;
    strike: number;
    type: "CE" | "PE";
    ltp: number;
    bid: number;
    ask: number;
    oi: number;
}

export interface IOptionChainSnapshot extends Document {
    underlying: string;
    expiry: Date;
    spotPrice: number;
    lotSize: number;
    snapshotAt: Date;
    uploadedBy: number;
    contracts: IOptionContract[];
    createdAt: Date;
    updatedAt: Date;
}

const optionContractSchema = new Schema<IOptionContract>(
    {
        symbol: { 
            type: String, 
            required: true 
        },
        strike: {
            type: Number,
            required: true,
            min: 0
        },
        type: {
            type: String,
            enum: ["CE", "PE"],
            required: true
        },
        ltp: {
            type: Number,
            required: true,
            min: 0
        },
        bid: {
            type: Number,
            required: true,
            min: 0
        },
        ask: {
            type: Number,
            required: true,
            min: 0
        },
        oi: {
            type: Number,
            required: true,
            min: 0
        },
    },
    { _id: false }
);

const optionChainSnapshotSchema = new Schema<IOptionChainSnapshot>(
    {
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
            min: 0,
        },
        lotSize: {
            type: Number,
            required: true,
            min: 1,
        },
        snapshotAt: {
            type: Date,
            required: true,
        },
        uploadedBy: {
            type: Number,
            required: true,
        },
        contracts: {
            type: [optionContractSchema],
            required: true,
        },
    },{
        timestamps: true,
    }
);

optionChainSnapshotSchema.index({
    underlying: 1,
    expiry: 1,
    snapshotAt: -1,
})

const OptionChainSnapshot: Model<IOptionChainSnapshot> = 
    mongoose.model<IOptionChainSnapshot>(
        "OptionChainSnapshot",
        optionChainSnapshotSchema
    )

export default OptionChainSnapshot;