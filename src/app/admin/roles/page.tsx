import { asc, count, eq } from "drizzle-orm";
import { Header } from "@/components/Header";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { db } from "@/db";
import { projects, roleProjects, roles, userRoles, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { CreateRoleDialog, DeleteRoleButton, EditRoleDialog } from "./role-forms";

export const dynamic = "force-dynamic";

export default async function AdminRolesPage() {
  const session = await requireAdmin();

  const [roleList, projectList, links, userCounts] = await Promise.all([
    db
      .select({
        id: roles.id,
        name: roles.name,
        createdAt: roles.createdAt,
        createdBy: users.username,
      })
      .from(roles)
      .leftJoin(users, eq(users.id, roles.createdById))
      .orderBy(asc(roles.name)),
    db
      .select({ id: projects.id, name: projects.name, visible: projects.visible })
      .from(projects)
      .orderBy(asc(projects.name)),
    db.select().from(roleProjects),
    db.select({ roleId: userRoles.roleId, n: count() }).from(userRoles).groupBy(userRoles.roleId),
  ]);

  const countByRole = new Map(userCounts.map((c) => [c.roleId, c.n]));

  return (
    <>
      <Header session={session} />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-8">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">Roles</h1>
          <CreateRoleDialog projects={projectList} />
        </div>
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Creation Date</TableHead>
                  <TableHead>Created By</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roleList.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-muted-foreground">
                      No roles yet.
                    </TableCell>
                  </TableRow>
                )}
                {roleList.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {r.createdAt ? r.createdAt.toISOString().slice(0, 10) : "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{r.createdBy ?? "—"}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <EditRoleDialog
                          id={r.id}
                          initialName={r.name}
                          initialProjectIds={links.filter((l) => l.roleId === r.id).map((l) => l.projectId)}
                          projects={projectList}
                        />
                        <DeleteRoleButton id={r.id} name={r.name} userCount={countByRole.get(r.id) ?? 0} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
