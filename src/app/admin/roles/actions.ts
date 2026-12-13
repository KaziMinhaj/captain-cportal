"use server";

import { count, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { projects, roleProjects, roles, userRoles } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import {
  canDeleteRole,
  firstError,
  isUniqueViolation,
  parseIdList,
  roleSchema,
  type ActionState,
} from "@/lib/validation";

function refresh() {
  revalidatePath("/admin/roles");
  revalidatePath("/admin/users");
  revalidatePath("/");
}

function parseId(value: FormDataEntryValue | null): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** Keeps only ids of projects that exist (guards against forged form values). */
async function existingProjectIds(ids: number[]): Promise<number[]> {
  if (ids.length === 0) return [];
  const rows = await db.select({ id: projects.id }).from(projects).where(inArray(projects.id, ids));
  return rows.map((r) => r.id);
}

export async function createRole(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireAdmin();
  const parsed = roleSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return { error: firstError(parsed) };
  const projectIds = await existingProjectIds(parseIdList(formData.getAll("projectIds")));

  let roleId: number;
  try {
    const [row] = await db
      .insert(roles)
      .values({ name: parsed.data.name, createdById: session.userId })
      .returning({ id: roles.id });
    roleId = row.id;
  } catch (err) {
    if (isUniqueViolation(err)) return { error: "Role name already taken" };
    throw err;
  }
  if (projectIds.length > 0) {
    try {
      await db.insert(roleProjects).values(projectIds.map((projectId) => ({ roleId, projectId })));
    } catch (err) {
      await db.delete(roles).where(eq(roles.id, roleId)); // no half-created role
      throw err;
    }
  }
  refresh();
  return { ok: true };
}

export async function updateRole(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const id = parseId(formData.get("id"));
  if (id === null) return { error: "Invalid role" };
  const parsed = roleSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return { error: firstError(parsed) };
  const projectIds = await existingProjectIds(parseIdList(formData.getAll("projectIds")));

  try {
    // batch() runs as a single transaction on the Neon HTTP driver
    const rename = db.update(roles).set({ name: parsed.data.name }).where(eq(roles.id, id));
    const clear = db.delete(roleProjects).where(eq(roleProjects.roleId, id));
    if (projectIds.length > 0) {
      const add = db
        .insert(roleProjects)
        .values(projectIds.map((projectId) => ({ roleId: id, projectId })));
      await db.batch([rename, clear, add]);
    } else {
      await db.batch([rename, clear]);
    }
  } catch (err) {
    if (isUniqueViolation(err)) return { error: "Role name already taken" };
    throw err;
  }
  refresh();
  return { ok: true };
}

export async function deleteRole(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const id = parseId(formData.get("id"));
  if (id === null) return { error: "Invalid role" };
  const [{ n }] = await db
    .select({ n: count() })
    .from(userRoles)
    .where(eq(userRoles.roleId, id));
  if (!canDeleteRole(n)) {
    return { error: `This role is assigned to ${n} user${n === 1 ? "" : "s"} and can't be deleted` };
  }
  await db.delete(roles).where(eq(roles.id, id));
  refresh();
  return { ok: true };
}
