import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { getServerEnv } from "@/lib/server/env";

declare global {
  var __adultoMayorPrisma__: PrismaClient | undefined;
}

function createPrismaClient() {
  const adapter = new PrismaPg({
    connectionString: getServerEnv().databaseUrl,
  });

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = global.__adultoMayorPrisma__ ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  global.__adultoMayorPrisma__ = prisma;
}
