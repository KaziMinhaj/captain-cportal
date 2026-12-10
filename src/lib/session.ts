import { jwtVerify, SignJWT } from "jose";
import type { Role } from "@/db/schema";

export type SessionPayload = { userId: number; username: string; role: Role };

export const SESSION_COOKIE = "mis_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

function getKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be set and at least 32 characters");
  }
  return new TextEncoder().encode(secret);
}

export async function encryptSession(p: SessionPayload): Promise<string> {
  return new SignJWT({ userId: p.userId, username: p.username, role: p.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getKey());
}

export async function decryptSession(
  token: string | undefined
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getKey(), { algorithms: ["HS256"] });
    const { userId, username, role } = payload;
    if (
      typeof userId !== "number" ||
      typeof username !== "string" ||
      (role !== "user" && role !== "admin")
    ) {
      return null;
    }
    return { userId, username, role };
  } catch {
    return null;
  }
}
