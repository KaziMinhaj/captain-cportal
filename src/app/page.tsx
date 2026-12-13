import Link from "next/link";
import { asc, sql } from "drizzle-orm";
import { Header } from "@/components/Header";
import { ProjectCard } from "@/components/ProjectCard";
import { Button } from "@/components/ui/button";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { visibleToUser } from "@/lib/visibility";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await requireUser();
  const list = await db
    .select({
      id: projects.id,
      name: projects.name,
      url: projects.url,
      hasIcon: sql<boolean>`${projects.iconData} is not null`,
    })
    .from(projects)
    .where(visibleToUser(session.userId))
    .orderBy(asc(projects.name));

  return (
    <>
      <Header session={session} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">Your apps</h1>
        {list.length === 0 ? (
          <div className="space-y-4">
            <p className="text-muted-foreground">No apps yet.</p>
            {session.role === "admin" && (
              <Button nativeButton={false} render={<Link href="/admin/projects" />}>
                Add your first project
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
