import { prisma } from "@/lib/server/db";
import { seedDatabase } from "@/lib/server/demo-seed";
import { loadAppStateFromDb } from "@/lib/server/mappers/demo-store";

export async function getAppState() {
  const userCount = await prisma.user.count();

  if (userCount === 0) {
    await seedDatabase(prisma, { reset: true });
  }

  return loadAppStateFromDb(prisma);
}

export async function resetAppState() {
  await seedDatabase(prisma, { reset: true });
  return loadAppStateFromDb(prisma);
}
