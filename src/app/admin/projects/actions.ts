"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { parseIcon } from "@/lib/icon";
import { firstError, projectSchema, type ActionState } from "@/lib/validation";

function refresh() {
  revalidatePath("/admin/projects");
  revalidatePath("/");
}

function parseId(value: FormDataEntryValue | null): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function createProject(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const parsed = projectSchema.safeParse({
    name: formData.get("name"),
    url: formData.get("url"),
  });
  if (!parsed.success) return { error: firstError(parsed) };
  const icon = await parseIcon(formData.get("icon"));
  if (icon && "error" in icon) return { error: icon.error };
  await db.insert(projects).values({
    ...parsed.data,
    ...(icon ? { iconData: icon.data, iconType: icon.type } : {}),
  });
  refresh();
  return { ok: true };
}

export async function updateProject(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdmin();
  const id = parseId(formData.get("id"));
  if (id === null) return { error: "Invalid project" };
  const parsed = projectSchema.safeParse({
    name: formData.get("name"),
    url: formData.get("url"),
  });
  if (!parsed.success) return { error: firstError(parsed) };
  const icon = await parseIcon(formData.get("icon"));
  if (icon && "error" in icon) return { error: icon.error };
  const iconChange = icon
    ? { iconData: icon.data, iconType: icon.type }
    : formData.get("removeIcon") === "on"
      ? { iconData: null, iconType: null }
      : {};
  await db
    .update(projects)
    .set({ ...parsed.data, ...iconChange })
    .where(eq(projects.id, id));
  refresh();
  return { ok: true };
}

export async function deleteProject(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = parseId(formData.get("id"));
  if (id === null) return;
  await db.delete(projects).where(eq(projects.id, id));
  refresh();
}

export async function setProjectVisible(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = parseId(formData.get("id"));
  if (id === null) return;
  const visible = formData.get("visible") === "true";
  await db.update(projects).set({ visible }).where(eq(projects.id, id));
  refresh();
}
