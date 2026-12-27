"use client";

import { UserPlus } from "@keyline-icons/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { RecordsTable, type Column, type View } from "@/components/panelo-ui/blocks/tables/two";
import { Button } from "@/components/panelo-ui/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/panelo-ui/ui/dialog";
import { Input } from "@/components/panelo-ui/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/panelo-ui/ui/select";
import { Label } from "@/components/ui/label";
import { useApp } from "@/components/alm/app-provider";
import { TonePill } from "@/components/alm/item-meta";
import { PageHeader } from "@/components/alm/page-header";
import { PersonAvatar } from "@/components/alm/person-avatar";
import type { AccessRole, Person } from "@/data/types";
import { formatDateTime } from "@/lib/format";

type PersonRow = Person;

const ACCESS_ROLES: AccessRole[] = ["Administrator", "Author", "Reviewer", "Viewer"];

const ACCESS_TONE = "var(--alm-blue)";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Dialog that invites a member to the Atlas workspace with one access role. */
function InviteMemberDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open ? <InviteMemberForm onClose={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function InviteMemberForm({ onClose }: { onClose: () => void }) {
  const { inviteMember, workspace, project } = useApp();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AccessRole>("Author");
  const [error, setError] = useState<string | null>(null);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clean = email.trim();
    if (!EMAIL_PATTERN.test(clean)) {
      setError("Enter a valid email address, like name@atlas.test.");
      document.getElementById("invite-email")?.focus();
      return;
    }
    inviteMember({ email: clean, role });
    toast.success(`Invitation sent to ${clean}`, {
      description: `They join with the ${role} role.`,
    });
    onClose();
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Invite member</DialogTitle>
        <DialogDescription>
          Invite a teammate to {workspace.name}. They get one access role in {project.name}.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="invite-email">
            Email <span className="text-destructive">*</span>
          </Label>
          <Input
            id="invite-email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (error) setError(null);
            }}
            placeholder="name@atlas.test"
            autoComplete="off"
            aria-required="true"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "invite-email-error" : undefined}
          />
          {error ? (
            <p id="invite-email-error" className="text-[12px] text-destructive">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="invite-role">Role</Label>
          <Select value={role} onValueChange={(value) => value && setRole(value as AccessRole)}>
            <SelectTrigger id="invite-role">
              <SelectValue>
                <TonePill tone={ACCESS_TONE}>{role}</TonePill>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {ACCESS_ROLES.map((option) => (
                <SelectItem key={option} value={option}>
                  <TonePill tone={ACCESS_TONE}>{option}</TonePill>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Send invitation</Button>
        </DialogFooter>
      </form>
    </>
  );
}

/** Access: the workspace member list with role views and an invite dialog. */
export function AccessView() {
  const { people, workspace, project } = useApp();
  const [inviting, setInviting] = useState(false);

  const rows = useMemo<PersonRow[]>(() => people.map((person) => ({ ...person })), [people]);

  const columns = useMemo<Column<PersonRow>[]>(
    () => [
      {
        id: "name",
        header: "Name",
        width: 250,
        cell: (row) => (
          <div className="flex min-w-0 items-center gap-2.5">
            <PersonAvatar seed={row.email} size={28} />
            <span className="flex min-w-0 flex-col">
              <span className="text-[13px] leading-4 font-medium break-words text-foreground">
                {row.name}
              </span>
              <span className="mt-0.5 text-[11.5px] leading-4 break-all text-muted-foreground">
                {row.email}
              </span>
            </span>
          </div>
        ),
        sortValue: (row) => row.name,
        text: (row) => `${row.name} ${row.email}`,
      },
      {
        id: "access",
        header: "Access",
        width: 140,
        cell: (row) => <TonePill tone={ACCESS_TONE}>{row.access}</TonePill>,
        sortValue: (row) => row.access,
        filter: {
          options: ACCESS_ROLES.map((role) => ({
            id: role,
            label: role,
            render: <TonePill tone={ACCESS_TONE}>{role}</TonePill>,
          })),
          value: (row) => row.access,
        },
        text: (row) => row.access,
      },
      {
        id: "jobTitle",
        header: "Job title",
        width: 170,
        cell: (row) => (
          <span className="text-[13px] leading-4 break-words text-foreground">{row.jobTitle}</span>
        ),
        sortValue: (row) => row.jobTitle,
        text: (row) => row.jobTitle,
      },
      {
        id: "lastActive",
        header: "Last active",
        width: 160,
        align: "end",
        cell: (row) => (
          <span className="text-[12.5px] whitespace-nowrap text-muted-foreground tabular-nums">
            {formatDateTime(row.lastActive)}
          </span>
        ),
        sortValue: (row) => row.lastActive,
        text: (row) => formatDateTime(row.lastActive),
      },
    ],
    [],
  );

  const views = useMemo<View[]>(
    () => [
      { id: "all", label: "All members", sort: { column: "name", dir: "asc" } },
      ...ACCESS_ROLES.map((role) => ({
        id: role.toLowerCase(),
        label: role,
        filters: { access: [role] },
        sort: { column: "name", dir: "asc" as const },
      })),
    ],
    [],
  );

  return (
    <>
      <div className="flex flex-col gap-5">
        <PageHeader
          eyebrow="Workspace"
          title="Access"
          description={`People in the ${workspace.name} workspace and what they can do in ${project.name}.`}
          actions={
            <Button type="button" onClick={() => setInviting(true)}>
              <UserPlus aria-hidden />
              Invite member
            </Button>
          }
        />

        <div className="h-[calc(100svh-120px)] min-h-[560px] overflow-hidden rounded-xl bg-card text-card-foreground ring-1 ring-border/70">
          <RecordsTable<PersonRow>
            headingLevel="h2"
            title="All members"
            description={`People in the ${workspace.name} workspace and what they can do in ${project.name}. Filter by role or search by name and email.`}
            rows={rows}
            columns={columns}
            views={views}
            defaultView="all"
            exportName="members"
            pageSize={10}
          />
        </div>
      </div>

      <InviteMemberDialog open={inviting} onOpenChange={setInviting} />
    </>
  );
}
