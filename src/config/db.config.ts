import { initPrisma } from "./prisma.js";

const connectDB = async (retries: number = 5, delay: number = 5000): Promise<void> => {
  // Initialize the Prisma client here, after dotenv/tsx has populated process.env.
  // All repositories access `prisma` via the Proxy, which reads from globalForPrisma.prisma
  // set by initPrisma() below.
  const prismaClient = initPrisma();

  for (let i = 0; i < retries; i++) {
    try {
      await prismaClient.$connect();
      console.log("PostgreSQL connected successfully via Prisma");
      return;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error(`Prisma connection attempt ${i + 1} failed:`, errorMessage);

      if (i < retries - 1) {
        console.log(`Retrying in ${delay / 1000} seconds...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        console.error("Prisma connection failed after all retries");
        process.exit(1);
      }
    }
  }
};

export default connectDB;
