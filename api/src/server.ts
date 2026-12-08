import app from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "./config/prisma.js";
import { connectMongoDB } from "./config/mongodb.js";

const startServer = async() => {
    await prisma.$connect();
    console.log("PostgreSQL connected successfully");

    await connectMongoDB();

    app.listen(env.PORT, () => {
        console.log(`OptionLens API running on http://localhost:${env.PORT}`);
        console.log(`Environment: ${env.NODE_ENV}`);
    });
};

startServer();