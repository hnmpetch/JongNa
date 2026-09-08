import { PrismaPg } from '@prisma/adapter-pg';
import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { PrismaClient } from "../../generated/prisma/client";
import { prismaAdapter } from 'better-auth/adapters/prisma';

const database = new Pool({
    connectionString: process.env['DATABASE_URL']
})

const trustedOrigins = [...new Set([
    process.env.WEB_ORIGIN,
    "http://localhost:5173",
    "http://127.0.0.1:5173",
].filter((origin): origin is string => Boolean(origin)))];

export const client = new PrismaClient({
    adapter: new PrismaPg({
        connectionString: process.env.DATABASE_URL
    })
})

export const auth = betterAuth({
    database: prismaAdapter(
        client, 
        {
            provider: "postgresql"
        },
    ),
    trustedOrigins,
    emailAndPassword: {
        enabled: true
    }
})

export default auth