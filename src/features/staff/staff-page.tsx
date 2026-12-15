"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, Input, Select, Badge, EmptyState, Spinner, Field, Modal, Toaster } from "@/components/ui";
import { PageLayout } from "@/components/page-layout";
import { Power, Pencil, Search, RefreshCw, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

type StaffMember = {
  id: string;
  full_name: string | null;
  email: string | null;
  role_id: string;
  role_name: string | null;
  is_active: boolean;
};

type RoleOption = {
  id: string;
  name: string;
};

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  content_manager: "Content Manager",
};

function roleLabel(name: string | null): string {
  if (!name) return "No role";
  return ROLE_LABELS[name] ?? name;
}

async function readError(response: Response, fallback: string): Promise<string> {
  const body = await response.json().catch(() => ({}));
  return body?.error || `${fallback} (HTTP ${response.status})`;
}

export function StaffManagementPage() {
  const qc = useQueryClient();
  const { toast, toasts } = useToast();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRoleId, setInviteRoleId] = useState("");
  const [inviteError, setInviteError] = useState("");

  const [pendingRole, setPendingRole] = useState<StaffMember | null>(null);
  const [pendingRoleId, setPendingRoleId] = useState("");
  const [pendingDelete, setPendingDelete] = useState<StaffMember | null>(null);


  // Roles drive the invite form, the role filter and the change-role dialog.
  const { data: roles = [] } = useQuery<RoleOption[]>({
    queryKey: ["roles", "options"],
    queryFn: async () => {
      const response = await fetch("/api/admin/roles");
      if (!response.ok) throw new Error(await readError(response, "Failed to load roles"));
      const body = await response.json();
      return (body.data ?? []) as RoleOption[];
    },
  });

  const { data: staff = [], isLoading, error } = useQuery<StaffMember[]>({
    queryKey: ["staff", "list"],
    queryFn: () => api.list<StaffMember>("staff"),
  });

  const inviteMutation = useMutation({
    mutationFn: async (values: { email: string; role_id: string }) => {
      const response = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) throw new Error(await readError(response, "Failed to send invitation"));
      return response.json();
    },
    onSuccess: (_data, values) => {
      setIsInviteOpen(false);
      setInviteEmail("");
      setInviteRoleId("");
      setInviteError("");
      qc.invalidateQueries({ queryKey: ["staff", "list"] });
      toast.success("Invitation sent", `An invitation was emailed to ${values.email}.`);
    },
    onError: (mutationError: Error) => setInviteError(mutationError.message),
  });

  const changeRoleMutation = useMutation({
    mutationFn: async ({ id, role_id }: { id: string; role_id: string }) => {
      const response = await fetch(`/api/admin/staff/${id}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role_id }),
      });
      if (!response.ok) throw new Error(await readError(response, "Failed to update role"));
      return response.json();
    },
    onSuccess: () => {
      setPendingRole(null);
      qc.invalidateQueries({ queryKey: ["staff", "list"] });
      toast.success("Role updated");
    },
    onError: (mutationError: Error) => toast.error("Role not updated", mutationError.message),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const response = await fetch(`/api/admin/staff/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active }),
      });
      if (!response.ok) throw new Error(await readError(response, "Failed to update status"));
      return response.json();
    },
    onSuccess: (_data, values) => {
      qc.invalidateQueries({ queryKey: ["staff", "list"] });
      toast.success(values.is_active ? "Staff member activated" : "Staff member suspended");
    },
    onError: (mutationError: Error) => toast.error("Status not updated", mutationError.message),
  });

  // DELETE /api/admin/staff/[id] is a soft deactivation (sets is_active = false).
  const deactivateMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/admin/staff/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error(await readError(response, "Failed to deactivate staff"));
      return response.json();
    },
    onSuccess: () => {
      setPendingDelete(null);
      qc.invalidateQueries({ queryKey: ["staff", "list"] });
      toast.success("Staff member deactivated", "History is preserved; the account keeps its records.");
    },
    onError: (mutationError: Error) => toast.error("Deactivation failed", mutationError.message),
  });

  // Close dialogs on Escape.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsInviteOpen(false);
      setPendingRole(null);
      setPendingDelete(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredStaff = useMemo(() => {
    const term = search.trim().toLowerCase();
    return staff.filter((member) => {
      const matchesSearch =
        !term ||
        (member.full_name ?? "").toLowerCase().includes(term) ||
        (member.email ?? "").toLowerCase().includes(term);
      const matchesRole = !roleFilter || member.role_name === roleFilter;
      const matchesStatus =
        statusFilter === "" || member.is_active === (statusFilter === "active");
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [staff, search, roleFilter, statusFilter]);

  const activeCount = staff.filter((member) => member.is_active).length;

  const submitInvite = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setInviteError("");

    if (!inviteEmail.trim() || !inviteRoleId) {
      setInviteError("Email and role are both required.");
      return;
    }

    inviteMutation.mutate({ email: inviteEmail.trim(), role_id: inviteRoleId });
  };

  return (
    <PageLayout
      title="Staff Management"
      subtitle={`${activeCount} active · ${staff.length} total`}
      actions={
        <Button variant="gold" onClick={() => setIsInviteOpen(true)}>
          Invite Staff
        </Button>
      }
    >
      <Toaster toasts={toasts} />

      {/* Filters */}
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Field label="Search">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              className="pl-9"
              placeholder="Name or email"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
        </Field>
        <Field label="Role">
          <Select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
            <option value="">All roles</option>
            {roles.map((role) => (
              <option key={role.id} value={role.name}>
                {roleLabel(role.name)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Status">
          <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </Select>
        </Field>
      </div>

      {/* Directory */}
      {isLoading ? (
        <Spinner label="Loading staff…" />
      ) : error ? (
        <div className="rounded-2xl border border-rose-600/30 bg-rose-600/10 p-4 text-sm text-rose-400">
          Could not load staff: {(error as Error).message}
        </div>
      ) : filteredStaff.length === 0 ? (
        <EmptyState
          title={staff.length === 0 ? "No staff yet" : "No staff match these filters"}
          description={
            staff.length === 0
              ? "Invite your first staff member to give them dashboard access."
              : "Try clearing the search box or widening the role and status filters."
          }
          action={
            staff.length === 0 ? (
              <Button variant="gold" onClick={() => setIsInviteOpen(true)}>
                Invite Staff
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="divide-y divide-workspace">
          {filteredStaff.map((member) => {
            const displayName = member.full_name || member.email || "Unnamed staff member";
            const isBusy =
              (toggleStatusMutation.isPending &&
                toggleStatusMutation.variables?.id === member.id) ||
              (deactivateMutation.isPending && deactivateMutation.variables === member.id);

            return (
              <div
                key={member.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="truncate font-medium text-primary">{displayName}</p>
                    <Badge status={member.is_active ? "active" : "inactive"}>
                      {member.is_active ? "Active" : "Suspended"}
                    </Badge>
                  </div>
                  <p className="mt-1 truncate text-xs text-muted">
                    {member.email || "no email on record"} • {roleLabel(member.role_name)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setPendingRole(member);
                      setPendingRoleId(member.role_id);
                    }}
                    disabled={isBusy}
                  >
                    <Pencil className="mr-1 h-4 w-4" />
                    Change role
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() =>
                      toggleStatusMutation.mutate({
                        id: member.id,
                        is_active: !member.is_active,
                      })
                    }
                    disabled={isBusy}
                  >
                    {member.is_active ? (
                      <RefreshCw className="mr-1 h-4 w-4" />
                    ) : (
                      <Power className="mr-1 h-4 w-4" />
                    )}
                    {member.is_active ? "Suspend" : "Reactivate"}
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => setPendingDelete(member)}
                    disabled={isBusy || !member.is_active}
                    aria-label={`Deactivate ${displayName}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Invite dialog */}
      {isInviteOpen && (
        <Modal open onClose={() => setIsInviteOpen(false)} title="Invite Staff Member">
          <form onSubmit={submitInvite} className="space-y-4">
            {inviteError && (
              <div className="rounded-lg border border-rose-600/30 bg-rose-600/10 p-3 text-sm text-rose-400">
                {inviteError}
              </div>
            )}
            <Field label="Email address">
              <Input
                type="email"
                placeholder="staff@ztlounge.com"
                value={inviteEmail}
                onChange={(event) => setInviteEmail(event.target.value)}
                disabled={inviteMutation.isPending}
                autoComplete="email"
              />
            </Field>
            <Field label="Role">
              <Select
                value={inviteRoleId}
                onChange={(event) => setInviteRoleId(event.target.value)}
                disabled={inviteMutation.isPending}
              >
                <option value="">Select a role…</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {roleLabel(role.name)}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsInviteOpen(false)}
                disabled={inviteMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" variant="gold" disabled={inviteMutation.isPending}>
                {inviteMutation.isPending ? "Sending…" : "Send Invitation"}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Change role dialog */}
      {pendingRole && (
        <Modal
          open
          onClose={() => setPendingRole(null)}
          title={`Change role — ${pendingRole.full_name || pendingRole.email || "staff member"}`}
        >
          <div className="space-y-4">
            <Field label="Role">
              <Select
                value={pendingRoleId}
                onChange={(event) => setPendingRoleId(event.target.value)}
                disabled={changeRoleMutation.isPending}
              >
                <option value="">Select a role…</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {roleLabel(role.name)}
                  </option>
                ))}
              </Select>
            </Field>
            <p className="text-xs text-muted">
              Demoting the last active super admin is blocked by the API.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                onClick={() => setPendingRole(null)}
                disabled={changeRoleMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="gold"
                onClick={() =>
                  changeRoleMutation.mutate({ id: pendingRole.id, role_id: pendingRoleId })
                }
                disabled={
                  changeRoleMutation.isPending ||
                  !pendingRoleId ||
                  pendingRoleId === pendingRole.role_id
                }
              >
                {changeRoleMutation.isPending ? "Saving…" : "Save role"}
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Deactivate dialog */}
      {pendingDelete && (
        <Modal open onClose={() => setPendingDelete(null)} title="Deactivate staff member?">
          <div className="space-y-4">
            <p className="text-sm text-secondary">
              {pendingDelete.full_name || pendingDelete.email} will lose dashboard access. Records
              and history are preserved — this is a soft deactivation, not a delete.
            </p>
            <div className="flex justify-end gap-2">
              <Button
                variant="ghost"
                onClick={() => setPendingDelete(null)}
                disabled={deactivateMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => deactivateMutation.mutate(pendingDelete.id)}
                disabled={deactivateMutation.isPending}
              >
                {deactivateMutation.isPending ? "Deactivating…" : "Deactivate"}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </PageLayout>
  );
}

