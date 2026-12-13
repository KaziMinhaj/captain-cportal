import Image from "next/image";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { logout } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import type { SessionPayload } from "@/lib/session";

export function Header({ session }: { session: SessionPayload }) {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/logo.jpg" alt="Captain" width={750} height={230} className="h-8 w-auto" priority />
          <span className="text-lg font-semibold tracking-tight">CPortal</span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          {session.role === "admin" && (
            <>
              <Button variant="ghost" nativeButton={false} render={<Link href="/admin/projects" />}>
                Projects
              </Button>
              <Button variant="ghost" nativeButton={false} render={<Link href="/admin/roles" />}>
                Roles
              </Button>
              <Button variant="ghost" nativeButton={false} render={<Link href="/admin/users" />}>
                Users
              </Button>
            </>
          )}
          <span className="hidden px-2 text-sm text-muted-foreground sm:inline">
            {session.username}
          </span>
          <form action={logout}>
            <Button type="submit" variant="outline">
              <LogOut />
              Log out
            </Button>
          </form>
        </nav>
      </div>
    </header>
  );
}
