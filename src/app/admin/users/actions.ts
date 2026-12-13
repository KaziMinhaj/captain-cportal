"use server";

import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { roles, userRoles, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import {
  canDeleteUser,
  firstError,
  isUniqueViolation,
  parseIdList,
  passwordSchema,
  roleIdsSchema,
  userSchema,
  type ActionState,
} from "@/lib/validation";

function parseId(value: FormDataEntryValue | null): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** Parses the selected role ids; returns an error string if none/invalid. */
async function readRoleIds(formData: FormData): Promise<{ ids: number[] } | { error: string }> {
  const parsed = roleIdsSchema.safeParse(parseIdList(formData.getAll("roleIds")));
  if (!parsed.success) return { error: firstError(parsed) };
  const found = await db.select({ id: roles.id }).from(roles).where(inArray(roles.id, parsed.data));
  if (found.length !== parsed.data.length) return { error: "Selected role no longer exists" };
  return { ids: parsed.data };
}

export async function createUser(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const parsed = userSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
    role: "user", // access level is not chosen here; permissions come from roles
  });
  if (!parsed.success) return { error: firstError(parsed) };
  const roleIds = await readRoleIds(formData);
  if ("error" in roleIds) return { error: roleIds.error };
  let userId: number;
  try {
    const [row] = await db
      .insert(users)
      .values({
        username: parsed.data.username,
        passwordHash: await hashPassword(parsed.data.password),
        role: parsed.data.role,
      })
      .returning({ id: users.id });
    userId = row.id;
  } catch (err) {
    if (isUniqueViolation(err)) return { error: "Username already taken" };
    throw err;
  }
  try {
    await db.insert(userRoles).values(roleIds.ids.map((roleId) => ({ userId, roleId })));
  } catch (err) {
    await db.delete(users).where(eq(users.id, userId)); // never leave a user without a role
    throw err;
  }
  revalidatePath("/admin/users");
  return { ok: true };
}

export async function resetPassword(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const id = parseId(formData.get("id"));
  if (id === null) return { error: "Invalid user" };
  const parsed = passwordSchema.safeParse(formData.get("password"));
  if (!parsed.success) return { error: firstError(parsed) };
  await db
    .update(users)
    .set({ passwordHash: await hashPassword(parsed.data) })
    .where(eq(users.id, id));
  revalidatePath("/admin/users");
  return { ok: true };
}

export async function deleteUser(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireAdmin();
  const id = parseId(formData.get("id"));
  if (id === null) return { error: "Invalid user" };
  if (!canDeleteUser(session.userId, id)) {
    return { error: "You can't delete your own account" };
  }
  await db.delete(users).where(eq(users.id, id));
  revalidatePath("/admin/users");
  return { ok: true };
}

export async function updateUserRoles(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const id = parseId(formData.get("id"));
  if (id === null) return { error: "Invalid user" };
  const roleIds = await readRoleIds(formData);
  if ("error" in roleIds) return { error: roleIds.error };
  await db.batch([
    db.delete(userRoles).where(eq(userRoles.userId, id)),
    db.insert(userRoles).values(roleIds.ids.map((roleId) => ({ userId: id, roleId }))),
  ]);
  revalidatePath("/admin/users");
  revalidatePath("/admin/roles");
  revalidatePath("/");
  return { ok: true };
}
