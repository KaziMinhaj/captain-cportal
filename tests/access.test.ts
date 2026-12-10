import { describe, expect, it } from "vitest";
import { canAccess } from "@/lib/access";

const user = { userId: 2, username: "u", role: "user" as const };
const admin = { userId: 1, username: "a", role: "admin" as const };

describe("canAccess", () => {
  it("sends anonymous users to login", () => {
    expect(canAccess("/", null)).toBe("login");
  });
  it("allows /login when logged out", () => {
    expect(canAccess("/login", null)).toBe("allow");
  });
  it("sends logged-in users away from /login", () => {
    expect(canAccess("/login", user)).toBe("home");
  });
  it("blocks users from /admin/projects", () => {
    expect(canAccess("/admin/projects", user)).toBe("home");
  });
  it("blocks users from /admin", () => {
    expect(canAccess("/admin", user)).toBe("home");
  });
  it("does not treat /administrator-guide as admin", () => {
    expect(canAccess("/administrator-guide", user)).toBe("allow");
  });
  it("allows admins into /admin/users", () => {
    expect(canAccess("/admin/users", admin)).toBe("allow");
  });
  it("allows users on /", () => {
    expect(canAccess("/", user)).toBe("allow");
  });
});
