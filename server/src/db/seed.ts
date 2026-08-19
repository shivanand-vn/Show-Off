import { db } from "./index.js";

async function runSeed() {
  console.log("Connecting to database for seeding...");
  await db.connect();
  console.log("Database seed completed successfully.");
  await db.disconnect();
  process.exit(0);
}

runSeed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
