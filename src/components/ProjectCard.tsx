import { ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { Project } from "@/db/schema";

function hostnameOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export function ProjectCard({
  project,
}: {
  project: Pick<Project, "name" | "url"> & { id?: number; hasIcon?: boolean };
}) {
  return (
    <a
      href={project.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className="transition-all group-hover:-translate-y-0.5 group-hover:shadow-md">
        <CardContent className="flex items-center gap-4">
          {project.hasIcon && project.id ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/projects/${project.id}/icon`}
              alt=""
              className="size-12 shrink-0 rounded-lg bg-muted object-cover"
            />
          ) : (
            <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary text-lg font-semibold text-primary-foreground">
              {project.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate font-medium">{project.name}</div>
            <div className="truncate text-sm text-muted-foreground">
              {hostnameOf(project.url)}
            </div>
          </div>
          <ExternalLink className="size-4 shrink-0 text-muted-foreground" />
        </CardContent>
      </Card>
    </a>
  );
}
