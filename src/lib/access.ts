import type { SessionPayload } from "@/lib/session";

export function canAccess(
  pathname: string,
  session: SessionPayload | null
): "allow" | "login" | "home" {
  if (pathname === "/login") return session ? "home" : "allow";
  if (!session) return "login";
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  if (isAdminPath && session.role !== "admin") return "home";
  return "allow";
}
