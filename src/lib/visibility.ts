import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { projects, roleProjects, userRoles } from "@/db/schema";

/** Project ids that any of the user's roles grants access to. */
export function projectIdsForUser(userId: number) {
  return db
    .select({ id: roleProjects.projectId })
    .from(roleProjects)
    .innerJoin(userRoles, eq(userRoles.roleId, roleProjects.roleId))
    .where(eq(userRoles.userId, userId));
}

/** Condition: globally visible AND granted by one of the user's roles. */
export function visibleToUser(userId: number) {
  return and(eq(projects.visible, true), inArray(projects.id, projectIdsForUser(userId)));
}
