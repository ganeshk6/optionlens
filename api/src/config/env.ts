
import dotenv from "dotenv";

dotenv.config();

export const env = {
    PORT: Number(process.env.PORT) || 3001,
    NODE_ENV: process.env.NODE_ENV || "development",
    CLIENT_URL: process.env.CLIENT_URL || "http://localhost:3000",
    DATABASE_URL: process.env.DATABASE_URL || "",
    MONGODB_URL: process.env.MONGODB_URL || "",
    JWT_SECRET: process.env.JWT_SECRET || "",

    AI_PROVIDER: process.env.AI_PROVIDER || "mock",
    GROQ_API_KEY: process.env.GROQ_API_KEY || "",
    GROQ_MODEL: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",

    get isProduction() {
        return this.NODE_ENV === "production";
    },

    get isDevelopment() {
        return this.NODE_ENV === "development";
    },

    get isAIProviderMock() {
        return this.AI_PROVIDER === "mock";
    },

    get isAIProviderOpenAI() {
        return this.AI_PROVIDER === "groq";
    },
};
