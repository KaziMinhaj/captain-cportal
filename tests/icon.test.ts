import { describe, expect, it } from "vitest";
import { MAX_ICON_BYTES, detectImageType, parseIcon } from "@/lib/icon";

const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
const gif = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61, 0, 0]);
const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 0x57, 0x45, 0x42, 0x50]);

describe("detectImageType", () => {
  it("detects png, jpeg, gif and webp by signature", () => {
    expect(detectImageType(png)).toBe("image/png");
    expect(detectImageType(jpeg)).toBe("image/jpeg");
    expect(detectImageType(gif)).toBe("image/gif");
    expect(detectImageType(webp)).toBe("image/webp");
  });
  it("rejects svg and html disguised as images", () => {
    expect(detectImageType(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
    expect(detectImageType(new TextEncoder().encode("<html></html>"))).toBeNull();
  });
});

describe("parseIcon", () => {
  it("returns null when no file was chosen", async () => {
    expect(await parseIcon(null)).toBeNull();
    expect(await parseIcon(new File([], ""))).toBeNull();
  });
  it("accepts a small png", async () => {
    const r = await parseIcon(new File([png], "a.png", { type: "image/png" }));
    expect(r).toMatchObject({ type: "image/png" });
    expect(r && "data" in r && typeof r.data).toBe("string");
  });
  it("rejects a file that is not an image even if named .png", async () => {
    const r = await parseIcon(new File(["hello world"], "a.png", { type: "image/png" }));
    expect(r).toEqual({ error: "Icon must be a PNG, JPEG, WebP or GIF image" });
  });
  it("rejects files over the size limit", async () => {
    const big = new Uint8Array(MAX_ICON_BYTES + 1);
    big.set(png);
    const r = await parseIcon(new File([big], "big.png", { type: "image/png" }));
    expect(r).toEqual({ error: "Icon must be 256 KB or smaller" });
  });
});
