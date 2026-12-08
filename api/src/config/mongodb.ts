import mongoose from "mongoose";
import { env } from "./env.js";

export const connectMongoDB = async () : Promise<void> => {
    try{
        if(!env.MONGODB_URL) {
            throw new Error("MONGODB_URL is missing in environment variables");
        }
        await mongoose.connect(env.MONGODB_URL);
        console.log("MongoDB connected successfully");
    }catch (error) {
        console.error("MongoDB connection failed:", error);
        throw error;
    }
};