import { asc } from "drizzle-orm";
import { Header } from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { db } from "@/db";
import { roles, userRoles, users } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import {
  AddUserForm,
  DeleteUserButton,
  EditUserRolesDialog,
  ResetPasswordDialog,
} from "./user-forms";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await requireAdmin();
  const [roleList, assignments] = await Promise.all([
    db.select({ id: roles.id, name: roles.name }).from(roles).orderBy(asc(roles.name)),
    db.select().from(userRoles),
  ]);
  const roleName = new Map(roleList.map((r) => [r.id, r.name]));
  const list = await db
    .select({
      id: users.id,
      username: users.username,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(asc(users.username));

  return (
    <>
      <Header session={session} />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
        <Card>
          <CardHeader>
            <CardTitle>Add user</CardTitle>
          </CardHeader>
          <CardContent>
            <AddUserForm roles={roleList} />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Username</TableHead>
                  <TableHead>Access</TableHead>
                  <TableHead>Roles</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.username}</TableCell>
                    <TableCell>
                      <Badge variant={u.role === "admin" ? "default" : "secondary"}>
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {assignments
                          .filter((a) => a.userId === u.id)
                          .map((a) => (
                            <Badge key={a.roleId} variant="outline">
                              {roleName.get(a.roleId)}
                            </Badge>
                          ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {u.createdAt ? u.createdAt.toISOString().slice(0, 10) : "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <EditUserRolesDialog
                          id={u.id}
                          username={u.username}
                          roles={roleList}
                          initialRoleIds={assignments.filter((a) => a.userId === u.id).map((a) => a.roleId)}
                        />
                        <ResetPasswordDialog id={u.id} username={u.username} />
                        {u.id !== session.userId && (
                          <DeleteUserButton id={u.id} username={u.username} />
                        )}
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
