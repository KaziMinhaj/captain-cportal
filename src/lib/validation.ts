import { z } from "zod";

const URL_MESSAGE = "Enter a full link starting with http:// or https://";

export const loginSchema = z.object({
  username: z.string().trim().toLowerCase().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export const projectSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name is too long"),
  url: z
    .string()
    .trim()
    .url(URL_MESSAGE)
    .refine((u) => URL.canParse(u) && ["http:", "https:"].includes(new URL(u).protocol), URL_MESSAGE),
});

export const passwordSchema = z.string().min(8, "Password must be at least 8 characters");

export const userSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Username must be at least 3 characters")
    .max(32, "Username must be at most 32 characters")
    .regex(/^[a-z0-9._-]+$/, "Username can only use letters, numbers, . _ -"),
  password: passwordSchema,
  role: z.enum(["user", "admin"], { message: "Invalid role" }),
});

export function canDeleteUser(actorId: number, targetId: number): boolean {
  return actorId !== targetId;
}

export function isUniqueViolation(err: unknown): boolean {
  if (typeof err !== "object" || err === null) return false;
  const e = err as { code?: unknown; cause?: unknown };
  if (e.code === "23505") return true;
  return isUniqueViolation(e.cause);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function firstError(result: z.ZodSafeParseResult<any>): string {
  if (result.success) return "Invalid input";
  return result.error.issues[0]?.message ?? "Invalid input";
}

export type ActionState = { error?: string; ok?: boolean } | undefined;
