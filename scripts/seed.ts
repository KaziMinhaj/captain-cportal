import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import { users } from "../src/db/schema";

dotenv.config();
dotenv.config({ path: ".env.local" });

async function main() {
  const url = process.env.DATABASE_URL;
  const rawName = process.env.SEED_ADMIN_USERNAME;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!url || !rawName || !password) {
    console.error(
      "Missing DATABASE_URL, SEED_ADMIN_USERNAME or SEED_ADMIN_PASSWORD in .env.local"
    );
    process.exit(1);
  }
  const username = rawName.trim().toLowerCase();
  const db = drizzle(neon(url));
  const existing = await db.select().from(users).where(eq(users.username, username));
  if (existing.length > 0) {
    console.log("Admin already exists");
    return;
  }
  await db
    .insert(users)
    .values({ username, passwordHash: await bcrypt.hash(password, 10), role: "admin" });
  console.log(`Created admin ${username}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
