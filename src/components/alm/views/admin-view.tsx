"use client";

import { ArrowRight, CircleCheck } from "@keyline-icons/react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/panelo-ui/ui/button";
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
import { pluralize } from "@/lib/format";
import { PersonAvatar } from "@/components/alm/person-avatar";
import { Panel } from "@/components/alm/ui";
import type { AccessRole } from "@/data/types";

const REGIONS = ["eu-west", "us-east"];

const TIME_ZONES = ["UTC", "Europe/Paris"];

const ACCESS_ROLES: AccessRole[] = ["Administrator", "Author", "Reviewer", "Viewer"];

const CAPABILITIES: { capability: string; allowed: AccessRole[] }[] = [
  { capability: "Manage workspace and access", allowed: ["Administrator"] },
  { capability: "Create and edit items", allowed: ["Administrator", "Author", "Reviewer"] },
  { capability: "Record sign-offs", allowed: ["Administrator", "Reviewer"] },
  { capability: "View the project", allowed: ["Administrator", "Author", "Reviewer", "Viewer"] },
];

/** Administration: workspace settings, the member list and the role capability matrix. */
export function AdminView() {
  const { workspace, projects, people } = useApp();

  const defaults = {
    name: workspace.name,
    projectId: workspace.defaultProjectId,
    region: workspace.region,
    timeZone: "UTC",
  };

  const [name, setName] = useState(defaults.name);
  const [projectId, setProjectId] = useState(defaults.projectId);
  const [region, setRegion] = useState(defaults.region);
  const [timeZone, setTimeZone] = useState(defaults.timeZone);
  const [nameError, setNameError] = useState<string | null>(null);

  const project = projects.find((entry) => entry.id === projectId) ?? projects[0];

  const save = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setNameError("Enter a workspace name of at least 2 characters.");
      document.getElementById("admin-workspace-name")?.focus();
      return;
    }
    setNameError(null);
    toast.success("Workspace settings saved", {
      description: "Changes are kept in memory for this demo.",
    });
  };

  const reset = () => {
    setName(defaults.name);
    setProjectId(defaults.projectId);
    setRegion(defaults.region);
    setTimeZone(defaults.timeZone);
    setNameError(null);
    toast("Workspace settings reset to defaults");
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow={`${workspace.name} · Workspace`}
        title="Administration"
        description={`Workspace settings, members and roles for ${workspace.name}.`}
      />

      <div className="flex max-w-4xl flex-col gap-5">
        <Panel className="p-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em]">General</h2>
          <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
            Name and regional defaults for this workspace.
          </p>

          <form onSubmit={save} noValidate className="mt-4 flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="admin-workspace-name">Workspace name</Label>
                <Input
                  id="admin-workspace-name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    if (nameError) setNameError(null);
                  }}
                  aria-invalid={nameError ? true : undefined}
                  aria-describedby={nameError ? "admin-workspace-name-error" : undefined}
                />
                {nameError ? (
                  <p id="admin-workspace-name-error" className="text-[12px] text-destructive">
                    {nameError}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="admin-default-project">Default project</Label>
                <Select
                  value={project?.id ?? ""}
                  onValueChange={(value) => value && setProjectId(value)}
                >
                  <SelectTrigger id="admin-default-project">
                    <SelectValue>{project?.name ?? "No project"}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((entry) => (
                      <SelectItem key={entry.id} value={entry.id}>
                        {entry.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="admin-region">Region</Label>
                <Select value={region} onValueChange={(value) => value && setRegion(value)}>
                  <SelectTrigger id="admin-region">
                    <SelectValue>{region}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {REGIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="admin-time-zone">Time zone</Label>
                <Select value={timeZone} onValueChange={(value) => value && setTimeZone(value)}>
                  <SelectTrigger id="admin-time-zone">
                    <SelectValue>{timeZone}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_ZONES.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
              <Button type="submit">Save changes</Button>
              <Button type="button" variant="outline" onClick={reset}>
                Reset
              </Button>
            </div>
          </form>
        </Panel>

        <Panel className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <div>
              <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Members</h2>
              <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
                {pluralize(people.length, "person", "people")} in {workspace.name}, with the access
                they hold in {project?.name ?? "the project"}.
              </p>
            </div>
            <Link
              href="/access"
              className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-md text-[13px] font-medium text-alm-blue underline-offset-4 transition-colors hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              Manage access
              <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          </div>

          <ul className="mt-4 flex flex-col divide-y divide-border/60">
            {people.map((person) => (
              <li
                key={person.id}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 first:pt-0 last:pb-0"
              >
                <PersonAvatar seed={person.email} size={32} />
                <div className="min-w-0 flex-1 basis-[180px]">
                  <p className="text-[13px] leading-5 font-medium break-words text-foreground">
                    {person.name}
                  </p>
                  <p className="text-[12px] leading-4 break-all text-muted-foreground">
                    {person.email}
                  </p>
                </div>
                <p className="min-w-0 text-[12.5px] text-muted-foreground sm:w-44">
                  {person.jobTitle}
                </p>
                <TonePill tone="var(--alm-blue)" className="ms-auto">
                  {person.access}
                </TonePill>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel className="p-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Roles and permissions</h2>
          <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
            What each access role can do in {project?.name ?? "the project"}.
          </p>

          <ul className="mt-4 flex flex-col gap-3 sm:hidden">
            {ACCESS_ROLES.map((role) => (
              <li key={role} className="rounded-lg border border-border/70 p-3">
                <p className="text-[13px] font-semibold text-foreground">{role}</p>
                <ul className="mt-2 flex flex-col gap-1.5">
                  {CAPABILITIES.map((row) => {
                    const allowed = row.allowed.includes(role);
                    return (
                      <li key={row.capability} className="flex items-center gap-2 text-[12.5px]">
                        {allowed ? (
                          <CircleCheck
                            aria-hidden
                            className="size-4 shrink-0"
                            style={{ color: "var(--alm-green)" }}
                          />
                        ) : (
                          <span
                            aria-hidden
                            className="grid size-4 shrink-0 place-items-center text-muted-foreground"
                          >
                            —
                          </span>
                        )}
                        <span className={allowed ? "text-foreground" : "text-muted-foreground"}>
                          {row.capability}
                        </span>
                        <span className="sr-only">{allowed ? "Allowed" : "Not allowed"}</span>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>

          <div
            className="mt-4 hidden overflow-x-auto overscroll-contain sm:block"
            tabIndex={0}
            role="region"
            aria-label="Roles and permissions table"
          >
            <table className="w-full min-w-[520px] border-collapse text-left text-[12.5px]">
              <caption className="sr-only">Capabilities allowed for each access role</caption>
              <thead>
                <tr className="border-b border-border/70">
                  <th
                    scope="col"
                    className="py-2 pe-4 text-[11.5px] font-semibold tracking-[0.06em] text-muted-foreground uppercase"
                  >
                    Capability
                  </th>
                  {ACCESS_ROLES.map((role) => (
                    <th
                      key={role}
                      scope="col"
                      className="px-3 py-2 text-center text-[11.5px] font-semibold tracking-[0.06em] text-muted-foreground uppercase"
                    >
                      {role}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CAPABILITIES.map((row) => (
                  <tr key={row.capability} className="border-b border-border/60 last:border-b-0">
                    <th scope="row" className="py-3 pe-4 text-left font-medium text-foreground">
                      {row.capability}
                    </th>
                    {ACCESS_ROLES.map((role) => {
                      const allowed = row.allowed.includes(role);
                      return (
                        <td key={role} className="px-3 py-3 text-center align-middle">
                          {allowed ? (
                            <span className="inline-flex items-center justify-center">
                              <CircleCheck
                                aria-hidden
                                className="size-4"
                                style={{ color: "var(--alm-green)" }}
                              />
                              <span className="sr-only">Allowed</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center">
                              <span aria-hidden className="text-muted-foreground">
                                —
                              </span>
                              <span className="sr-only">Not allowed</span>
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  );
}
