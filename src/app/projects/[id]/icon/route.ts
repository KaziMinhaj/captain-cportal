import { createHash } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { visibleToUser } from "@/lib/visibility";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return new Response(null, { status: 401 });

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return new Response(null, { status: 404 });

  const [p] = await db
    .select({ data: projects.iconData, type: projects.iconType })
    .from(projects)
    .where(
      session.role === "admin"
        ? eq(projects.id, id) // admins manage every project, so see every icon
        : and(eq(projects.id, id), visibleToUser(session.userId))
    )
    .limit(1);
  // Anyone who can't see the project gets the same 404 as "no icon".
  if (!p || !p.data || !p.type) {
    return new Response(null, { status: 404 });
  }

  const etag = `"${createHash("sha1").update(p.data).digest("hex")}"`;
  const headers = {
    ETag: etag,
    "Cache-Control": "private, no-cache",
    "X-Content-Type-Options": "nosniff",
  };
  if (request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(Buffer.from(p.data, "base64"), {
    headers: { ...headers, "Content-Type": p.type },
  });
}
