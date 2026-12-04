import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalForPrisma = global as unknown as { prisma: PrismaClient | undefined };

export function initPrisma(): PrismaClient {
  if (!globalForPrisma.prisma) {
    const connectionString = process.env.DATABASE_URL;
    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    globalForPrisma.prisma = new PrismaClient({ adapter, log: ["error"] });
  }
  return globalForPrisma.prisma;
}

// All repositories import this. It will be populated by the time
// any request arrives because initPrisma() is called in connectDB()
// which runs before the HTTP server starts accepting connections.
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop: string | symbol) {
    if (!globalForPrisma.prisma) {
      throw new Error(
        `Prisma accessed before initPrisma() was called. ` +
        `Ensure connectDB() completes before handling requests.`
      );
    }
    const val = (globalForPrisma.prisma as any)[prop];
    return typeof val === "function" ? val.bind(globalForPrisma.prisma) : val;
  },
});
