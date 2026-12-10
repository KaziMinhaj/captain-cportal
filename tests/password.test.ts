import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/password";

describe("password", () => {
  it("hash verifies correct password", async () => {
    const hash = await hashPassword("secret-pass");
    expect(await verifyPassword("secret-pass", hash)).toBe(true);
  });
  it("hash rejects wrong password", async () => {
    const hash = await hashPassword("secret-pass");
    expect(await verifyPassword("other", hash)).toBe(false);
  });
  it("hash is not plaintext", async () => {
    expect(await hashPassword("secret-pass")).not.toBe("secret-pass");
  });
});
