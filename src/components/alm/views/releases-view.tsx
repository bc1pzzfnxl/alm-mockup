"use client";

import { CalendarDays, Plus } from "@keyline-icons/react";
import { useState } from "react";
import { toast } from "sonner";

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
import { Label } from "@/components/ui/label";
import { useApp } from "@/components/alm/app-provider";
import { TonePill } from "@/components/alm/item-meta";
import { PageHeader } from "@/components/alm/page-header";
import { Panel, ProgressBar } from "@/components/alm/ui";
import { DEMO_NOW } from "@/data";
import type { Release } from "@/data/types";
import { daysBetween, formatDate, formatRange } from "@/lib/format";
import { progressOf } from "@/lib/items";

const RELEASE_STATUS: Record<Release["status"], { label: string; tone: string; bar: string }> = {
  released: { label: "Released", tone: "var(--alm-green)", bar: "var(--alm-green)" },
  "in-progress": { label: "In progress", tone: "var(--alm-blue)", bar: "var(--primary)" },
  planned: {
    label: "Planned",
    tone: "var(--muted-foreground)",
    bar: "color-mix(in oklab, var(--primary) 30%, var(--card))",
  },
};

const DAY_MS = 24 * 60 * 60 * 1000;

function monthSegments(startIso: string, endIso: string) {
  const start = new Date(`${startIso}T00:00:00Z`);
  const endExclusive = new Date(new Date(`${endIso}T00:00:00Z`).getTime() + DAY_MS);
  const total = Math.max(1, daysBetween(startIso, endIso) + 1);
  const segments: { label: string; left: number; width: number }[] = [];
  let cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));

  while (cursor < endExclusive) {
    const next = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 1));
    const from = cursor < start ? start : cursor;
    const to = next > endExclusive ? endExclusive : next;
    const leftDays = Math.round((from.getTime() - start.getTime()) / DAY_MS);
    const spanDays = Math.max(1, Math.round((to.getTime() - from.getTime()) / DAY_MS));
    segments.push({
      label: new Intl.DateTimeFormat("en-GB", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(cursor),
      left: (leftDays / total) * 100,
      width: (spanDays / total) * 100,
    });
    cursor = next;
  }
  return segments;
}

function ReleaseTimeline({
  releases,
  items,
}: {
  releases: Release[];
  items: ReturnType<typeof useApp>["items"];
}) {
  if (releases.length === 0) return null;
  const rangeStart = releases.reduce(
    (min, release) => (release.startDate < min ? release.startDate : min),
    releases[0].startDate,
  );
  const rangeEnd = releases.reduce(
    (max, release) => (release.endDate > max ? release.endDate : max),
    releases[0].endDate,
  );
  const totalDays = Math.max(1, daysBetween(rangeStart, rangeEnd) + 1);
  const months = monthSegments(rangeStart, rangeEnd);
  const todayLeft = Math.min(
    100,
    Math.max(0, (daysBetween(rangeStart, DEMO_NOW.slice(0, 10)) / totalDays) * 100),
  );

  return (
    <Panel className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Roadmap</h2>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            Release windows from {formatDate(rangeStart)} to {formatDate(rangeEnd)}.
          </p>
        </div>
        <ul className="flex items-center gap-4 text-[12px] text-muted-foreground">
          {(["released", "in-progress", "planned"] as const).map((status) => (
            <li key={status} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-2.5 rounded-sm"
                style={{ background: RELEASE_STATUS[status].bar }}
              />
              {RELEASE_STATUS[status].label}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 overflow-x-auto pb-1">
        <div className="min-w-[680px]">
          {/* Month header */}
          <div className="flex items-center gap-3">
            <div className="w-[164px] shrink-0" />
            <div className="relative h-6 flex-1">
              {months.map((month) => (
                <span
                  key={month.label}
                  className="absolute top-0 truncate ps-2 text-[11px] font-medium text-muted-foreground"
                  style={{ left: `${month.left}%`, width: `${month.width}%` }}
                >
                  {month.label}
                </span>
              ))}
              <span
                className="absolute top-0 -translate-x-1/2 rounded-full bg-destructive/10 px-1.5 text-[10.5px] font-semibold whitespace-nowrap text-destructive"
                style={{ left: `${todayLeft}%` }}
              >
                Today
              </span>
            </div>
          </div>

          {/* Rows */}
          <div className="relative mt-1 flex flex-col gap-2">
            {releases.map((release) => {
              const releaseItems = items.filter((item) => item.releaseId === release.id);
              const progress = progressOf(releaseItems);
              const status = RELEASE_STATUS[release.status];
              const left = (daysBetween(rangeStart, release.startDate) / totalDays) * 100;
              const width = Math.max(
                2,
                ((daysBetween(release.startDate, release.endDate) + 1) / totalDays) * 100,
              );
              return (
                <div key={release.id} className="flex items-center gap-3">
                  <div className="w-[164px] shrink-0">
                    <p className="truncate text-[13px] font-medium text-foreground">
                      {release.version} · {release.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {release.status === "released"
                        ? `Released ${formatDate(release.endDate)}`
                        : `${progress.percent}% · ends ${formatDate(release.endDate)}`}
                    </p>
                  </div>
                  <div className="relative h-11 flex-1 rounded-lg bg-muted/40">
                    {months.map((month) => (
                      <span
                        key={month.label}
                        aria-hidden
                        className="absolute inset-y-0 w-px bg-border/70"
                        style={{ left: `${month.left}%` }}
                      />
                    ))}
                    <span
                      aria-hidden
                      className="absolute inset-y-0 z-10 w-px bg-destructive/70"
                      style={{ left: `${todayLeft}%` }}
                    />
                    <div
                      className="absolute top-1/2 z-10 flex h-7 -translate-y-1/2 items-center overflow-hidden rounded-md text-[11px] font-semibold whitespace-nowrap text-white shadow-xs"
                      style={{
                        left: `${left}%`,
                        width: `${width}%`,
                        background:
                          release.status === "released"
                            ? status.bar
                            : `color-mix(in oklab, ${status.bar} 28%, var(--card))`,
                        border:
                          release.status === "planned"
                            ? `1px dashed color-mix(in oklab, var(--primary) 55%, var(--card))`
                            : undefined,
                      }}
                      role="img"
                      aria-label={`${release.version} ${release.name}: ${formatRange(release.startDate, release.endDate)}, ${status.label}, ${progress.percent}% done`}
                    >
                      {release.status !== "planned" ? (
                        <span
                          aria-hidden
                          className="absolute inset-y-0 left-0"
                          style={{
                            width: `${progress.percent}%`,
                            background:
                              release.status === "released" ? "transparent" : "var(--primary)",
                          }}
                        />
                      ) : null}
                      {width > 16 ? (
                        <span className="relative z-10 truncate px-2">{release.version}</span>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Panel>
  );
}

function NewReleaseDialog({ onClose }: { onClose: () => void }) {
  const { addRelease, releases } = useApp();
  const [version, setVersion] = useState("");
  const [name, setName] = useState("");
  const [theme, setTheme] = useState("");
  const [endDate, setEndDate] = useState("2027-03-13");
  const [errors, setErrors] = useState<{ version?: string; name?: string; endDate?: string }>({});

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { version?: string; name?: string; endDate?: string } = {};
    const cleanVersion = version.trim();
    if (!/^\d+\.\d+$/.test(cleanVersion)) nextErrors.version = "Use a version like 1.6.";
    if (releases.some((release) => release.version === cleanVersion)) {
      nextErrors.version = `Version ${cleanVersion} already exists.`;
    }
    if (name.trim().length < 2) nextErrors.name = "Enter a release name.";
    if (!endDate || endDate <= DEMO_NOW.slice(0, 10)) {
      nextErrors.endDate = "Pick a target date after 27 Dec 2026.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const release = addRelease({ version: cleanVersion, name, theme, endDate });
    toast.success(`Release ${release.version} planned`, {
      description: `${release.name} is now on the roadmap.`,
    });
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New release</DialogTitle>
          <DialogDescription>
            Plan a version of Mistral. It starts today and runs to the target date you choose.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <div className="grid grid-cols-[110px_minmax(0,1fr)] gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="release-version">Version</Label>
              <Input
                id="release-version"
                value={version}
                onChange={(event) => setVersion(event.target.value)}
                placeholder="1.6"
                aria-invalid={errors.version ? true : undefined}
                aria-describedby={errors.version ? "release-version-error" : undefined}
                autoFocus
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="release-name">Name</Label>
              <Input
                id="release-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Audit trail"
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "release-name-error" : undefined}
              />
            </div>
          </div>
          {errors.version ? (
            <p id="release-version-error" className="-mt-2 text-[12px] text-destructive">
              {errors.version}
            </p>
          ) : null}
          {errors.name ? (
            <p id="release-name-error" className="-mt-2 text-[12px] text-destructive">
              {errors.name}
            </p>
          ) : null}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="release-theme">Theme</Label>
            <Input
              id="release-theme"
              value={theme}
              onChange={(event) => setTheme(event.target.value)}
              placeholder="What does this release focus on?"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="release-date">Target date</Label>
            <Input
              id="release-date"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              aria-invalid={errors.endDate ? true : undefined}
              aria-describedby={errors.endDate ? "release-date-error" : undefined}
            />
            {errors.endDate ? (
              <p id="release-date-error" className="text-[12px] text-destructive">
                {errors.endDate}
              </p>
            ) : null}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">Plan release</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Releases: roadmap timeline, release cards with live scope progress, and a New release dialog. */
export function ReleasesView() {
  const { releases, items } = useApp();
  const [creating, setCreating] = useState(false);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="Governance"
        title="Releases"
        description="Scope, dates and readiness for every version of Mistral. Progress counts the items attached to each release."
        actions={
          <Button type="button" onClick={() => setCreating(true)}>
            <Plus aria-hidden />
            New release
          </Button>
        }
      />

      <ReleaseTimeline releases={releases} items={items} />

      <section
        aria-label="Release list"
        className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
      >
        {releases.map((release) => {
          const status = RELEASE_STATUS[release.status];
          const releaseItems = items.filter((item) => item.releaseId === release.id);
          const progress = progressOf(releaseItems);
          const requirements = releaseItems.filter((item) => item.type === "requirement").length;
          const tests = releaseItems.filter((item) => item.type === "test-case").length;
          const defects = releaseItems.filter((item) => item.type === "defect").length;
          return (
            <Panel key={release.id} className="flex flex-col p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[16px] font-semibold tracking-[-0.01em]">
                  {release.version} · {release.name}
                </h2>
                <TonePill tone={status.tone} dot>
                  {status.label}
                </TonePill>
              </div>
              <p className="mt-1.5 text-[12.5px] leading-5 text-muted-foreground">
                {release.theme}
              </p>
              <p className="mt-3 flex items-center gap-1.5 text-[12px] text-muted-foreground">
                <CalendarDays aria-hidden className="size-3.5" />
                {formatRange(release.startDate, release.endDate)}
              </p>
              <div className="mt-4">
                <div className="flex items-center justify-between gap-2 text-[12.5px]">
                  <span className="font-medium">{progress.percent}% done</span>
                  <span className="text-muted-foreground">
                    {progress.done} of {progress.total} items
                  </span>
                </div>
                <ProgressBar
                  className="mt-2"
                  value={progress.percent}
                  tone={status.tone}
                  label={`${release.version} progress`}
                />
              </div>
              <p className="mt-3 text-[12px] text-muted-foreground">
                {requirements} requirement{requirements === 1 ? "" : "s"} · {tests} test case
                {tests === 1 ? "" : "s"} · {defects} defect{defects === 1 ? "" : "s"} in scope
              </p>
              <p className="mt-auto pt-4 text-[12px] text-muted-foreground">
                {release.status === "released"
                  ? `Released on ${formatDate(release.endDate)}`
                  : `Target date ${formatDate(release.endDate)}`}
              </p>
            </Panel>
          );
        })}
      </section>

      {creating ? <NewReleaseDialog onClose={() => setCreating(false)} /> : null}
    </div>
  );
}
