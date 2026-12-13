"use client";

import { useActionState, useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ActionState } from "@/lib/validation";
import { createRole, deleteRole, updateRole } from "./actions";

type Action = (prev: ActionState, formData: FormData) => Promise<ActionState>;
type ProjectOption = { id: number; name: string; visible: boolean };

function RoleFields({
  idPrefix,
  name,
  setName,
  projects,
  selected,
  setSelected,
}: {
  idPrefix: string;
  name: string;
  setName: (v: string) => void;
  projects: ProjectOption[];
  selected: number[];
  setSelected: (v: number[]) => void;
}) {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-name`}>Role name</Label>
        <Input
          id={`${idPrefix}-name`}
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label>Projects this role can see</Label>
        <div className="max-h-56 space-y-2 overflow-y-auto rounded-lg border p-3">
          {projects.length === 0 && (
            <p className="text-sm text-muted-foreground">No projects yet.</p>
          )}
          {projects.map((p) => (
            <div key={p.id} className="flex items-center gap-2">
              <Checkbox
                id={`${idPrefix}-p-${p.id}`}
                checked={selected.includes(p.id)}
                onCheckedChange={(c) =>
                  setSelected(c ? [...selected, p.id] : selected.filter((x) => x !== p.id))
                }
              />
              <Label htmlFor={`${idPrefix}-p-${p.id}`} className="font-normal">
                {p.name}
                {!p.visible && <span className="text-muted-foreground"> (hidden for everyone)</span>}
              </Label>
            </div>
          ))}
        </div>
        {selected.map((id) => (
          <input key={id} type="hidden" name="projectIds" value={id} />
        ))}
      </div>
    </>
  );
}

export function CreateRoleDialog({ projects }: { projects: ProjectOption[] }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<number[]>([]);
  const [state, action, pending] = useActionState<ActionState, FormData>(
    async (prev, fd) => {
      const result = await (createRole as Action)(prev, fd);
      if (result?.ok) {
        setOpen(false);
        toast.success("Role created");
      }
      return result;
    },
    undefined
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) {
          setName("");
          setSelected([]);
        }
      }}
    >
      <DialogTrigger render={<Button />}>Create role</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create role</DialogTitle>
          <DialogDescription>Choose which projects people with this role can see.</DialogDescription>
        </DialogHeader>
        <form action={action} className="space-y-4">
          <RoleFields
            idPrefix="new-role"
            name={name}
            setName={setName}
            projects={projects}
            selected={selected}
            setSelected={setSelected}
          />
          {state?.error && (
            <p role="alert" className="text-sm text-destructive">
              {state.error}
            </p>
          )}
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Creating…" : "Create role"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function EditRoleDialog({
  id,
  initialName,
  initialProjectIds,
  projects,
}: {
  id: number;
  initialName: string;
  initialProjectIds: number[];
  projects: ProjectOption[];
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(initialName);
  const [selected, setSelected] = useState<number[]>(initialProjectIds);
  const [state, action, pending] = useActionState<ActionState, FormData>(
    async (prev, fd) => {
      const result = await (updateRole as Action)(prev, fd);
      if (result?.ok) {
        setOpen(false);
        toast.success("Role updated");
      }
      return result;
    },
    undefined
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) {
          setName(initialName);
          setSelected(initialProjectIds);
        }
      }}
    >
      <DialogTrigger render={<Button variant="outline" size="sm" />}>Edit</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit role</DialogTitle>
          <DialogDescription>Choose which projects people with this role can see.</DialogDescription>
        </DialogHeader>
        <form action={action} className="space-y-4">
          <input type="hidden" name="id" value={id} />
          <RoleFields
            idPrefix={`role-${id}`}
            name={name}
            setName={setName}
            projects={projects}
            selected={selected}
            setSelected={setSelected}
          />
          {state?.error && (
            <p role="alert" className="text-sm text-destructive">
              {state.error}
            </p>
          )}
          <DialogFooter>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteRoleButton({
  id,
  name,
  userCount,
}: {
  id: number;
  name: string;
  userCount: number;
}) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<ActionState, FormData>(
    async (prev, fd) => {
      const result = await (deleteRole as Action)(prev, fd);
      if (result?.ok) {
        setOpen(false);
        toast.success(`Deleted ${name}`);
      }
      return result;
    },
    undefined
  );

  if (userCount > 0) {
    return (
      <Button
        variant="destructive"
        size="sm"
        disabled
        title={`Assigned to ${userCount} user${userCount === 1 ? "" : "s"}`}
      >
        Delete
      </Button>
    );
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="destructive" size="sm" />}>
        Delete
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
          <AlertDialogDescription>This can&apos;t be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <form action={action} className="space-y-4">
          <input type="hidden" name="id" value={id} />
          {state?.error && (
            <p role="alert" className="text-sm text-destructive">
              {state.error}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction type="submit" variant="destructive" disabled={pending}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
