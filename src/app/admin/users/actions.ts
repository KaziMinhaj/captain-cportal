"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import {
  canDeleteUser,
  firstError,
  isUniqueViolation,
  passwordSchema,
  userSchema,
  type ActionState,
} from "@/lib/validation";

function parseId(value: FormDataEntryValue | null): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function createUser(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const parsed = userSchema.safeParse({
    username: formData.get("username"),
    password: formData.get("password"),
    role: formData.get("role"),
  });
  if (!parsed.success) return { error: firstError(parsed) };
  try {
    await db.insert(users).values({
      username: parsed.data.username,
      passwordHash: await hashPassword(parsed.data.password),
      role: parsed.data.role,
    });
  } catch (err) {
    if (isUniqueViolation(err)) return { error: "Username already taken" };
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
