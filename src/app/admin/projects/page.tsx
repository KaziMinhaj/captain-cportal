import { asc, sql } from "drizzle-orm";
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
import { projects } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import {
  AddProjectForm,
  DeleteProjectButton,
  EditProjectDialog,
  VisibilitySwitch,
} from "./project-forms";

export const dynamic = "force-dynamic";

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export default async function AdminProjectsPage() {
  const session = await requireAdmin();
  const list = await db
    .select({
      id: projects.id,
      name: projects.name,
      url: projects.url,
      visible: projects.visible,
      hasIcon: sql<boolean>`${projects.iconData} is not null`,
    })
    .from(projects)
    .orderBy(asc(projects.name));

  return (
    <>
      <Header session={session} />
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
        <Card>
          <CardHeader>
            <CardTitle>Add project</CardTitle>
          </CardHeader>
          <CardContent>
            <AddProjectForm />
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Link</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Visible</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-muted-foreground">
                      No projects yet.
                    </TableCell>
                  </TableRow>
                )}
                {list.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-medium">
                      <span className="flex items-center gap-2">
                        {p.hasIcon && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={`/projects/${p.id}/icon`}
                            alt=""
                            className="size-6 rounded object-cover"
                          />
                        )}
                        {p.name}
                      </span>
                    </TableCell>
                    <TableCell>
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground underline-offset-4 hover:underline"
                      >
                        {hostnameOf(p.url)}
                      </a>
                    </TableCell>
                    <TableCell>
                      <Badge variant={p.visible ? "default" : "secondary"}>
                        {p.visible ? "Visible" : "Hidden"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <VisibilitySwitch id={p.id} visible={p.visible} />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <EditProjectDialog
                          id={p.id}
                          initialName={p.name}
                          initialUrl={p.url}
                          hasIcon={p.hasIcon}
                        />
                        <DeleteProjectButton id={p.id} name={p.name} />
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
