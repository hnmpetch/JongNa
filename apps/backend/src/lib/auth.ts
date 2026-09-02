import { PrismaPg } from '@prisma/adapter-pg';
import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { PrismaClient } from "../../generated/prisma/client";
import { prismaAdapter } from 'better-auth/adapters/prisma';

const database = new Pool({
    connectionString: process.env['DATABASE_URL']
})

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
    trustedOrigins: [
        "http://localhost:5173"
    ],
    emailAndPassword: {
        enabled: true
    }
})

export default auth