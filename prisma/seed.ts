import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { seedDatabase } from "../src/lib/server/demo-seed";
import { getServerEnv } from "../src/lib/server/env";

config({ path: ".env.local" });
config();

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: getServerEnv().databaseUrl,
  }),
});

async function main() {
  await seedDatabase(prisma, { reset: true });
}

main()
  .catch((error) => {
    console.error("Seed error:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
