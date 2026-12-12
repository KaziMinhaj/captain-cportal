"use client";

import { useActionState, useRef, useState } from "react";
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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { ActionState } from "@/lib/validation";
import {
  createProject,
  deleteProject,
  setProjectVisible,
  updateProject,
} from "./actions";

type Action = (prev: ActionState, formData: FormData) => Promise<ActionState>;

function ProjectFields({
  idPrefix,
  name,
  url,
  setName,
  setUrl,
}: {
  idPrefix: string;
  name: string;
  url: string;
  setName: (v: string) => void;
  setUrl: (v: string) => void;
}) {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-name`}>Name</Label>
        <Input
          id={`${idPrefix}-name`}
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-url`}>Link</Label>
        <Input
          id={`${idPrefix}-url`}
          name="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-icon`}>Icon (optional)</Label>
        <Input
          id={`${idPrefix}-icon`}
          name="icon"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
        />
      </div>
    </>
  );
}

export function AddProjectForm() {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [state, action, pending] = useActionState<ActionState, FormData>(
    async (prev, fd) => {
      const result = await (createProject as Action)(prev, fd);
      if (result?.ok) {
        setName("");
        setUrl("");
        toast.success("Project added");
      }
      return result;
    },
    undefined
  );

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
      <ProjectFields idPrefix="add" name={name} url={url} setName={setName} setUrl={setUrl} />
      <Button type="submit" disabled={pending}>
        {pending ? "Adding…" : "Add project"}
      </Button>
      {state?.error && (
        <p role="alert" className="text-sm text-destructive sm:col-span-4">
          {state.error}
        </p>
      )}
    </form>
  );
}

export function EditProjectDialog({
  id,
  initialName,
  initialUrl,
  hasIcon,
}: {
  id: number;
  initialName: string;
  initialUrl: string;
  hasIcon: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(initialName);
  const [url, setUrl] = useState(initialUrl);
  const [state, action, pending] = useActionState<ActionState, FormData>(
    async (prev, fd) => {
      const result = await (updateProject as Action)(prev, fd);
      if (result?.ok) {
        setOpen(false);
        toast.success("Project updated");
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
          setUrl(initialUrl);
        }
      }}
    >
      <DialogTrigger render={<Button variant="outline" size="sm" />}>Edit</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit project</DialogTitle>
        </DialogHeader>
        <form action={action} className="space-y-4">
          <input type="hidden" name="id" value={id} />
          <ProjectFields
            idPrefix={`edit-${id}`}
            name={name}
            url={url}
            setName={setName}
            setUrl={setUrl}
          />
          {hasIcon && (
            <div className="flex items-center gap-2">
              <Checkbox id={`rm-${id}`} name="removeIcon" />
              <Label htmlFor={`rm-${id}`}>Remove current icon</Label>
            </div>
          )}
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

export function DeleteProjectButton({ id, name }: { id: number; name: string }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" size="sm" />}>
        Delete
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
          <AlertDialogDescription>This can&apos;t be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <form action={deleteProject}>
          <input type="hidden" name="id" value={id} />
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction type="submit" variant="destructive">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function VisibilitySwitch({ id, visible }: { id: number; visible: boolean }) {
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <form ref={formRef} action={setProjectVisible}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="visible" value={String(!visible)} />
      <Switch
        checked={visible}
        onCheckedChange={() => formRef.current?.requestSubmit()}
        aria-label={visible ? "Hide project" : "Show project"}
      />
    </form>
  );
}
