export const MAX_ICON_BYTES = 256 * 1024;

const startsWith = (b: Uint8Array, sig: number[], offset = 0) =>
  sig.every((v, i) => b[offset + i] === v);

export function detectImageType(b: Uint8Array): string | null {
  if (startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (startsWith(b, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith(b, [0x47, 0x49, 0x46, 0x38])) return "image/gif";
  if (startsWith(b, [0x52, 0x49, 0x46, 0x46]) && startsWith(b, [0x57, 0x45, 0x42, 0x50], 8))
    return "image/webp";
  return null;
}

export type ParsedIcon = { data: string; type: string } | { error: string } | null;

/** null = no file chosen. Validates size and real file signature (SVG is not allowed). */
export async function parseIcon(file: FormDataEntryValue | null): Promise<ParsedIcon> {
  if (!(file instanceof File) || file.size === 0) return null;
  if (file.size > MAX_ICON_BYTES) return { error: "Icon must be 256 KB or smaller" };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectImageType(bytes);
  if (!type) return { error: "Icon must be a PNG, JPEG, WebP or GIF image" };
  return { data: Buffer.from(bytes).toString("base64"), type };
}
