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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ActionState } from "@/lib/validation";
import { createUser, deleteUser, resetPassword, updateUserRoles } from "./actions";

type Action = (prev: ActionState, formData: FormData) => Promise<ActionState>;
type RoleOption = { id: number; name: string };

function RolePicker({
  idPrefix,
  roles,
  selected,
  setSelected,
}: {
  idPrefix: string;
  roles: RoleOption[];
  selected: number[];
  setSelected: (v: number[]) => void;
}) {
  return (
    <div className="space-y-2">
      <Label>Roles (at least one)</Label>
      <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border p-3">
        {roles.length === 0 && (
          <p className="text-sm text-muted-foreground">Create a role first on the Roles page.</p>
        )}
        {roles.map((r) => (
          <div key={r.id} className="flex items-center gap-2">
            <Checkbox
              id={`${idPrefix}-r-${r.id}`}
              checked={selected.includes(r.id)}
              onCheckedChange={(c) =>
                setSelected(c ? [...selected, r.id] : selected.filter((x) => x !== r.id))
              }
            />
            <Label htmlFor={`${idPrefix}-r-${r.id}`} className="font-normal">
              {r.name}
            </Label>
          </div>
        ))}
      </div>
      {selected.map((id) => (
        <input key={id} type="hidden" name="roleIds" value={id} />
      ))}
    </div>
  );
}

export function EditUserRolesDialog({
  id,
  username,
  roles,
  initialRoleIds,
}: {
  id: number;
  username: string;
  roles: RoleOption[];
  initialRoleIds: number[];
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<number[]>(initialRoleIds);
  const [state, action, pending] = useActionState<ActionState, FormData>(
    async (prev, fd) => {
      const result = await (updateUserRoles as Action)(prev, fd);
      if (result?.ok) {
        setOpen(false);
        toast.success(`Roles updated for ${username}`);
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
        if (o) setSelected(initialRoleIds);
      }}
    >
      <DialogTrigger render={<Button variant="outline" size="sm" />}>Roles</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Roles for {username}</DialogTitle>
        </DialogHeader>
        <form action={action} className="space-y-4">
          <input type="hidden" name="id" value={id} />
          <RolePicker idPrefix={`ur-${id}`} roles={roles} selected={selected} setSelected={setSelected} />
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

export function AddUserForm({ roles }: { roles: RoleOption[] }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [roleIds, setRoleIds] = useState<number[]>([]);
  const [state, action, pending] = useActionState<ActionState, FormData>(
    async (prev, fd) => {
      const result = await (createUser as Action)(prev, fd);
      if (result?.ok) {
        setUsername("");
        setPassword("");
        setRole("user");
        setRoleIds([]);
        toast.success("User created");
      }
      return result;
    },
    undefined
  );

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-[1fr_1fr_10rem] sm:items-start">
      <div className="space-y-2">
        <Label htmlFor="new-username">Username</Label>
        <Input
          id="new-username"
          name="username"
          autoComplete="off"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="new-password">Password</Label>
        <Input
          id="new-password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="new-role">Access</Label>
        <input type="hidden" name="role" value={role} />
        <Select value={role} onValueChange={(v) => v && setRole(v)}>
          <SelectTrigger id="new-role" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="user">user</SelectItem>
            <SelectItem value="admin">admin</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="sm:col-span-3">
        <RolePicker idPrefix="new" roles={roles} selected={roleIds} setSelected={setRoleIds} />
      </div>
      <div className="flex items-center gap-4 sm:col-span-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Adding…" : "Add user"}
        </Button>
        {state?.error && (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}

export function ResetPasswordDialog({ id, username }: { id: number; username: string }) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [state, action, pending] = useActionState<ActionState, FormData>(
    async (prev, fd) => {
      const result = await (resetPassword as Action)(prev, fd);
      if (result?.ok) {
        setOpen(false);
        setPassword("");
        toast.success(`Password reset for ${username}`);
      }
      return result;
    },
    undefined
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        Reset password
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reset password for {username}</DialogTitle>
        </DialogHeader>
        <form action={action} className="space-y-4">
          <input type="hidden" name="id" value={id} />
          <div className="space-y-2">
            <Label htmlFor={`pw-${id}`}>New password</Label>
            <Input
              id={`pw-${id}`}
              name="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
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

export function DeleteUserButton({ id, username }: { id: number; username: string }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<ActionState, FormData>(
    async (prev, fd) => {
      const result = await (deleteUser as Action)(prev, fd);
      if (result?.ok) {
        setOpen(false);
        toast.success(`Deleted ${username}`);
      }
      return result;
    },
    undefined
  );

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="destructive" size="sm" />}>
        Delete
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {username}?</AlertDialogTitle>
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
