"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, UserX, X, Save } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatDate } from "@/lib/utils";

const ROLES = [
  { value: "OPERATOR", label: "Operator — read content, handle complaints" },
  { value: "EDITOR", label: "Editor — manage content and upload training material" },
  { value: "ADMIN", label: "Administrator — full access including users and settings" },
  { value: "SUPER_ADMIN", label: "Super administrator — full access" },
  { value: "CITIZEN", label: "Citizen — no console access" },
];

const ROLE_STYLES: Record<string, string> = {
  SUPER_ADMIN: "bg-primary text-primary-foreground",
  ADMIN: "bg-primary/15 text-primary",
  EDITOR: "bg-accent/20 text-accent-foreground",
  OPERATOR: "bg-secondary text-secondary-foreground",
  CITIZEN: "bg-muted text-muted-foreground",
};

interface StaffUser {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: string;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export function UsersManager({
  currentRole,
  currentUserId,
}: {
  currentRole: string;
  currentUserId: string;
}) {
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/users?take=100");
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Could not load users.");
      setUsers(data.items ?? []);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function changeRole(id: string, role: string) {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "Could not change this role.");
      return;
    }
    void load();
  }

  async function toggleActive(user: StaffUser) {
    const res = await fetch(`/api/admin/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !user.isActive }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => null);
      alert(data?.error ?? "Could not update this account.");
      return;
    }
    void load();
  }

  const assignableRoles =
    currentRole === "SUPER_ADMIN" ? ROLES : ROLES.filter((r) => r.value !== "SUPER_ADMIN");

  return (
    <>
      <PageHeader
        title="Users"
        description="Staff accounts and their roles. Accounts are deactivated rather than deleted so audit trails stay attributable."
        action={
          <Button className="gap-1.5" onClick={() => setCreating(true)}>
            <Plus className="size-4" /> Add user
          </Button>
        }
      />

      {error && (
        <Card className="mb-4 border-destructive/40 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </Card>
      )}

      <Card className="overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-12 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" /> Loading…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b bg-secondary/50">
                <tr>
                  <th className="px-4 py-3 text-start font-medium">User</th>
                  <th className="px-4 py-3 text-start font-medium">Role</th>
                  <th className="px-4 py-3 text-start font-medium">Status</th>
                  <th className="px-4 py-3 text-start font-medium">Last sign-in</th>
                  <th className="px-4 py-3 text-end font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = u.id === currentUserId;
                  const locked = u.role === "SUPER_ADMIN" && currentRole !== "SUPER_ADMIN";
                  return (
                    <tr key={u.id} className="border-b last:border-0 hover:bg-secondary/30">
                      <td className="px-4 py-3">
                        <p className="font-medium">
                          {u.name}
                          {isSelf && <span className="ms-2 text-xs text-muted-foreground">(you)</span>}
                        </p>
                        <p className="text-xs text-muted-foreground">{u.email ?? u.phone ?? "—"}</p>
                      </td>
                      <td className="px-4 py-3">
                        {locked ? (
                          <Badge className={ROLE_STYLES[u.role]}>{u.role.replace("_", " ")}</Badge>
                        ) : (
                          <Select
                            value={u.role}
                            onChange={(e) => changeRole(u.id, e.target.value)}
                            className="h-9 w-40 text-xs"
                            aria-label={`Role for ${u.name}`}
                          >
                            {assignableRoles.map((r) => (
                              <option key={r.value} value={r.value}>
                                {r.value.replace("_", " ")}
                              </option>
                            ))}
                          </Select>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          className={
                            u.isActive
                              ? "bg-primary/10 text-primary"
                              : "bg-muted text-muted-foreground"
                          }
                        >
                          {u.isActive ? "Active" : "Deactivated"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {u.lastLoginAt ? formatDate(u.lastLoginAt) : "Never"}
                      </td>
                      <td className="px-4 py-3 text-end">
                        {!isSelf && !locked && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="gap-1.5 text-destructive hover:bg-destructive/10"
                            onClick={() => toggleActive(u)}
                          >
                            <UserX className="size-4" />
                            {u.isActive ? "Deactivate" : "Reactivate"}
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {creating && (
        <CreateUserDialog
          roles={assignableRoles}
          onClose={() => setCreating(false)}
          onCreated={() => {
            setCreating(false);
            void load();
          }}
        />
      )}
    </>
  );
}

function CreateUserDialog({
  roles,
  onClose,
  onCreated,
}: {
  roles: { value: string; label: string }[];
  onClose: () => void;
  onCreated: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const form = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          password: form.get("password"),
          role: form.get("role"),
          phone: form.get("phone") || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Could not create this account.");
      onCreated();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4 py-10"
      role="dialog"
      aria-modal="true"
      aria-label="Add user"
    >
      <Card className="w-full max-w-lg">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-semibold">Add user</h2>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close">
            <X className="size-4" />
          </Button>
        </div>

        <form onSubmit={submit} className="space-y-4 p-6">
          <div>
            <label htmlFor="u-name" className="mb-1.5 block text-sm font-medium">
              Full name <span className="text-destructive">*</span>
            </label>
            <Input id="u-name" name="name" required minLength={2} />
          </div>
          <div>
            <label htmlFor="u-email" className="mb-1.5 block text-sm font-medium">
              Email <span className="text-destructive">*</span>
            </label>
            <Input id="u-email" name="email" type="email" required />
          </div>
          <div>
            <label htmlFor="u-phone" className="mb-1.5 block text-sm font-medium">
              Phone
            </label>
            <Input id="u-phone" name="phone" />
          </div>
          <div>
            <label htmlFor="u-password" className="mb-1.5 block text-sm font-medium">
              Temporary password <span className="text-destructive">*</span>
            </label>
            <Input id="u-password" name="password" type="password" required minLength={8} />
            <p className="mt-1 text-xs text-muted-foreground">
              At least 8 characters. Ask the user to change it after their first sign-in.
            </p>
          </div>
          <div>
            <label htmlFor="u-role" className="mb-1.5 block text-sm font-medium">
              Role <span className="text-destructive">*</span>
            </label>
            <Select id="u-role" name="role" defaultValue="EDITOR" required>
              {roles.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </Select>
          </div>

          {error && (
            <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving} className="gap-1.5">
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Create account
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
