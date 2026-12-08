
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

import { env } from "./env.js";

if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing in environment variables");
}

const adapter = new PrismaPg({
    connectionString: env.DATABASE_URL,
});

export const prisma = new PrismaClient({
    adapter,
});
