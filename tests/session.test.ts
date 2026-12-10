import { SignJWT } from "jose";
import { describe, expect, it } from "vitest";
import { decryptSession, encryptSession } from "@/lib/session";

const payload = { userId: 1, username: "a", role: "admin" as const };
const key = () => new TextEncoder().encode(process.env.SESSION_SECRET);

describe("session", () => {
  it("round-trips payload", async () => {
    const out = await decryptSession(await encryptSession(payload));
    expect(out).toMatchObject(payload);
  });
  it("returns null for undefined token", async () => {
    expect(await decryptSession(undefined)).toBeNull();
  });
  it("returns null for garbage token", async () => {
    expect(await decryptSession("abc.def.ghi")).toBeNull();
  });
  it("returns null for tampered token", async () => {
    const t = await encryptSession(payload);
    const last = t.slice(-1) === "A" ? "B" : "A";
    expect(await decryptSession(t.slice(0, -1) + last)).toBeNull();
  });
  it("returns null for expired token", async () => {
    const t = await new SignJWT({ ...payload })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime(Math.floor(Date.now() / 1000) - 10)
      .sign(key());
    expect(await decryptSession(t)).toBeNull();
  });
});
