// One-time, idempotent: gives every existing user a role so nobody loses access when
// project visibility becomes role-based. Creates "Default" (all projects) if no roles exist.
import dotenv from "dotenv";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq, notInArray } from "drizzle-orm";
import { projects, roleProjects, roles, userRoles, users } from "../src/db/schema";

dotenv.config();
dotenv.config({ path: ".env.local" });

async function main() {
  const db = drizzle(neon(process.env.DATABASE_URL!));
  let [role] = await db.select().from(roles).limit(1);
  if (!role) {
    const [admin] = await db.select().from(users).where(eq(users.role, "admin")).limit(1);
    [role] = await db
      .insert(roles)
      .values({ name: "Default", createdById: admin?.id ?? null })
      .returning();
    const all = await db.select({ id: projects.id }).from(projects);
    if (all.length) {
      await db.insert(roleProjects).values(all.map((p) => ({ roleId: role.id, projectId: p.id })));
    }
    console.log(`Created role Default with ${all.length} project(s)`);
  }
  const withRole = db.select({ id: userRoles.userId }).from(userRoles);
  const orphans = await db.select({ id: users.id }).from(users).where(notInArray(users.id, withRole));
  if (orphans.length) {
    await db.insert(userRoles).values(orphans.map((u) => ({ userId: u.id, roleId: role.id })));
  }
  console.log(`Assigned "${role.name}" to ${orphans.length} user(s) without a role`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
