import { describe, expect, it } from "vitest";
import {
  canDeleteUser,
  isUniqueViolation,
  projectSchema,
  userSchema,
} from "@/lib/validation";

const URL_MSG = "Enter a full link starting with http:// or https://";

describe("projectSchema", () => {
  it("accepts https url", () => {
    expect(
      projectSchema.safeParse({ name: "ERP", url: "https://erp.example.com" }).success
    ).toBe(true);
  });
  it("rejects url without scheme", () => {
    expect(
      projectSchema.safeParse({ name: "ERP", url: "erp.example.com" }).success
    ).toBe(false);
  });
  it("rejects javascript url", () => {
    const r = projectSchema.safeParse({ name: "ERP", url: "javascript:alert(1)" });
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].message).toBe(URL_MSG);
  });
  it("rejects empty name", () => {
    expect(
      projectSchema.safeParse({ name: "   ", url: "https://a.com" }).success
    ).toBe(false);
  });
});

describe("userSchema", () => {
  it("lowercases username", () => {
    const r = userSchema.parse({ username: " Rahim ", password: "password1", role: "user" });
    expect(r.username).toBe("rahim");
  });
  it("rejects short password", () => {
    expect(
      userSchema.safeParse({ username: "rahim", password: "short", role: "user" }).success
    ).toBe(false);
  });
  it("rejects bad role", () => {
    expect(
      userSchema.safeParse({ username: "rahim", password: "password1", role: "owner" }).success
    ).toBe(false);
  });
});

describe("canDeleteUser", () => {
  it("blocks self", () => {
    expect(canDeleteUser(1, 1)).toBe(false);
    expect(canDeleteUser(1, 2)).toBe(true);
  });
});

describe("isUniqueViolation", () => {
  it("detects 23505", () => {
    expect(isUniqueViolation({ code: "23505" })).toBe(true);
    expect(isUniqueViolation({ cause: { code: "23505" } })).toBe(true);
    expect(isUniqueViolation(new Error("x"))).toBe(false);
  });
});

import { canDeleteRole, parseIdList, roleIdsSchema, roleSchema } from "@/lib/validation";

describe("roleSchema", () => {
  it("trims and accepts a normal name", () => {
    expect(roleSchema.parse({ name: "  Sales  " }).name).toBe("Sales");
  });
  it("rejects empty and overlong names", () => {
    expect(roleSchema.safeParse({ name: "  " }).success).toBe(false);
    expect(roleSchema.safeParse({ name: "x".repeat(51) }).success).toBe(false);
  });
});

describe("parseIdList", () => {
  it("keeps unique positive integers and drops junk", () => {
    expect(parseIdList(["1", "2", "2", "x", "-3", "0", "4.5", ""])).toEqual([1, 2]);
  });
  it("ignores File entries", () => {
    expect(parseIdList([new File(["1"], "a.txt")])).toEqual([]);
  });
});

describe("roleIdsSchema", () => {
  it("requires at least one role", () => {
    const r = roleIdsSchema.safeParse([]);
    expect(r.success).toBe(false);
    if (!r.success) expect(r.error.issues[0].message).toBe("Select at least one role");
  });
  it("accepts ids", () => {
    expect(roleIdsSchema.safeParse([1, 2]).success).toBe(true);
  });
});

describe("canDeleteRole", () => {
  it("only allows deleting roles with no users", () => {
    expect(canDeleteRole(0)).toBe(true);
    expect(canDeleteRole(1)).toBe(false);
  });
});
