"use client";

import {
  ArrowRight,
  Bug,
  CalendarDays,
  Columns3,
  FileText,
  FlaskConical,
  History,
  ListTodo,
  Plus,
  Rocket,
  Target,
  Users,
} from "@keyline-icons/react";
import Link from "next/link";

import { PieChart } from "@/components/panelo-ui/blocks/charts/pie-chart";
import { Button } from "@/components/panelo-ui/ui/button";
import { useApp } from "@/components/alm/app-provider";
import { ACTIVITY_KIND_META, StatusPill, TonePill } from "@/components/alm/item-meta";
import { PageHeader } from "@/components/alm/page-header";
import { PersonAvatar } from "@/components/alm/person-avatar";
import { Panel, ProgressBar, StatCard } from "@/components/alm/ui";
import { DEMO_NOW, personById } from "@/data";
import {
  activeSprint,
  countByStatus,
  countByType,
  formatNumber,
  progressOf,
  requirementCoverage,
  sprintItems,
} from "@/lib/items";
import { daysBetween, formatDate, formatDateTime, formatRange } from "@/lib/format";

/** Project home: the flagship screen, rebuilt from the reference project-home capture. */
export function HomeView() {
  const { project, people, items, activity, acceptanceTests, signOffs, releases, sprints } =
    useApp();

  const typeCounts = countByType(items);
  const requirementStatus = countByStatus(items.filter((item) => item.type === "requirement"));
  const requirements = items.filter((item) => item.type === "requirement");
  const coverage = requirementCoverage(items, acceptanceTests);

  const sprint = activeSprint(sprints);
  const sprintList = sprint ? sprintItems(items, sprint.id) : [];
  const sprintProgress = progressOf(sprintList);
  const sprintFocus = sprintList
    .filter((item) => item.status !== "done")
    .sort((a, b) => a.status.localeCompare(b.status))
    .slice(0, 5);

  const defects = items.filter((item) => item.type === "defect");
  const openDefects = defects.filter((item) => item.status !== "done").length;
  const testCases = items.filter((item) => item.type === "test-case");
  const passedTests = testCases.filter((item) => item.result === "passed").length;
  const failedTests = testCases.filter((item) => item.result === "failed").length;
  const notRunTests = testCases.filter((item) => item.result === "not-run").length;

  const nextRelease = releases.find((release) => release.status === "in-progress") ?? releases[0];
  const releaseItems = items.filter((item) => item.releaseId === nextRelease.id);
  const releaseProgress = progressOf(releaseItems);
  const pendingReleaseSignOffs = signOffs.filter(
    (signOff) =>
      signOff.status === "pending" && releaseItems.some((item) => item.key === signOff.itemKey),
  ).length;
  const daysToRelease = Math.max(0, daysBetween(DEMO_NOW, nextRelease.endDate));

  const recentActivity = activity.slice(0, 6);
  const pieData = [
    { label: "Done", value: requirementStatus.done },
    { label: "In review", value: requirementStatus["in-review"] },
    { label: "In progress", value: requirementStatus["in-progress"] },
    { label: "New", value: requirementStatus.new },
  ].filter((entry) => entry.value > 0);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow={`${"Atlas"} · Project`}
        title={project.name}
        badge={
          <TonePill tone="var(--alm-blue)" dot>
            Demo
          </TonePill>
        }
        description={project.description}
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/board">
                <Columns3 aria-hidden />
                Board
              </Link>
            </Button>
            <Button asChild>
              <Link href="/items/new">
                <Plus aria-hidden />
                New item
              </Link>
            </Button>
          </>
        }
      />

      <section
        aria-label="Item overview"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Requirements"
          value={formatNumber(typeCounts.requirement)}
          icon={FileText}
          tone="var(--alm-blue)"
          href="/requirements"
          hint={`${requirementStatus.done} done · ${coverage.covered.length} covered by passing tests`}
        />
        <StatCard
          label="Tasks"
          value={formatNumber(typeCounts.task)}
          icon={ListTodo}
          tone="var(--alm-teal)"
          href="/tasks"
          hint={`${sprintProgress.done} of ${sprintProgress.total} done in ${sprint?.name.split("·")[0]?.trim() ?? "the active sprint"}`}
          progress={{ value: sprintProgress.percent, label: "Active sprint progress" }}
        />
        <StatCard
          label="Defects"
          value={formatNumber(typeCounts.defect)}
          icon={Bug}
          tone="var(--alm-amber)"
          href="/defects"
          hint={`${openDefects} open · ${defects.length - openDefects} resolved`}
        />
        <StatCard
          label="Test cases"
          value={formatNumber(typeCounts["test-case"])}
          icon={FlaskConical}
          tone="var(--alm-green)"
          href="/test-cases"
          hint={`${passedTests} passed · ${failedTests} failed · ${notRunTests} not run`}
        />
      </section>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Active sprint */}
            <Panel className="flex flex-col p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-[13px] font-semibold text-foreground">
                  <span className="grid size-7 place-items-center rounded-lg bg-primary/10 text-alm-blue">
                    <Target aria-hidden className="size-4" />
                  </span>
                  Active sprint
                </h2>
                <Link
                  href="/backlog"
                  className="inline-flex h-6 items-center gap-1 rounded-sm text-[12.5px] font-medium text-alm-blue hover:underline"
                >
                  Backlog
                  <ArrowRight aria-hidden className="size-3.5" />
                </Link>
              </div>
              <h3 className="mt-3 text-[17px] leading-6 font-semibold tracking-[-0.01em]">
                {sprint?.name}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
                <CalendarDays aria-hidden className="size-3.5" />
                {sprint ? formatRange(sprint.startDate, sprint.endDate) : "No active sprint"}
              </p>
              <div className="mt-4 flex items-center justify-between gap-2 text-[12.5px]">
                <span className="font-medium">{sprintProgress.percent}% complete</span>
                <span className="text-muted-foreground">
                  {sprintProgress.done} of {sprintProgress.total}{" "}
                  {sprintProgress.total === 1 ? "item" : "items"} done
                </span>
              </div>
              <ProgressBar
                className="mt-2"
                value={sprintProgress.percent}
                label={`${sprint?.name ?? "Sprint"} progress`}
              />
              <ul className="mt-4 flex flex-col divide-y divide-border/60 border-t border-border/70">
                {sprintFocus.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={`/items/${encodeURIComponent(item.key)}`}
                      title={item.title}
                      className="group flex items-center gap-2.5 py-2.5 outline-none focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="w-[52px] shrink-0 font-mono text-[11.5px] text-muted-foreground">
                        {item.key}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-[13px] font-medium transition-colors group-hover:text-alm-blue">
                        {item.title}
                      </span>
                      <StatusPill status={item.status} className="hidden sm:inline-flex" />
                      <PersonAvatar seed={personById(people, item.assigneeId).email} size={22} />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-4">
                <Button asChild variant="outline" size="sm" className="w-full">
                  <Link href="/board">
                    <Columns3 aria-hidden />
                    Open board
                  </Link>
                </Button>
              </div>
            </Panel>

            {/* Requirement status + coverage */}
            <Panel className="flex flex-col p-5">
              {pieData.length > 0 ? (
                <PieChart data={pieData} title="Requirements by status" />
              ) : (
                <div>
                  <h2 className="text-base leading-6 font-medium tracking-tight">
                    Requirements by status
                  </h2>
                  <p className="mt-4 rounded-lg border border-dashed border-border px-4 py-8 text-center text-[13px] text-muted-foreground">
                    No requirements yet. Create one to see the breakdown here.
                  </p>
                </div>
              )}
              <div className="mt-auto border-t border-border/70 pt-4">
                <div className="flex items-center justify-between gap-2 text-[12.5px]">
                  <span className="font-medium">Coverage by passing tests</span>
                  <span className="text-muted-foreground">
                    {coverage.covered.length} of {requirements.length} requirements
                  </span>
                </div>
                <ProgressBar
                  className="mt-2"
                  value={
                    requirements.length === 0
                      ? 0
                      : (coverage.covered.length / requirements.length) * 100
                  }
                  tone="var(--alm-green)"
                  label="Requirement coverage"
                />
                <p className="mt-2 text-[12px] leading-4 text-muted-foreground">
                  {coverage.uncovered.length === 0
                    ? "Every requirement is covered by a passing acceptance test."
                    : `${coverage.uncovered.length} requirement${coverage.uncovered.length === 1 ? "" : "s"} still ${coverage.uncovered.length === 1 ? "needs" : "need"} a passing acceptance test.`}
                </p>
              </div>
            </Panel>
          </div>

          {/* Recent activity */}
          <Panel className="flex flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
              <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
                <History aria-hidden className="size-4 text-muted-foreground" />
                Recent activity
              </h2>
              <Link
                href="/activity"
                className="inline-flex h-6 items-center gap-1 rounded-sm text-[12.5px] font-medium text-alm-blue hover:underline"
              >
                Activity log
                <ArrowRight aria-hidden className="size-3.5" />
              </Link>
            </div>
            <ul className="divide-y divide-border/60">
              {recentActivity.map((entry) => {
                const meta = ACTIVITY_KIND_META[entry.kind];
                const KindIcon = meta.icon;
                const actor = personById(people, entry.actorId);
                const linkedKey =
                  entry.subjectKey && items.some((item) => item.key === entry.subjectKey)
                    ? entry.subjectKey
                    : null;
                const body = (
                  <div className="flex items-start gap-3 px-5 py-3.5">
                    <span
                      className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg"
                      style={{
                        backgroundColor: `color-mix(in oklab, ${meta.tone} 11%, transparent)`,
                        color: `color-mix(in oklab, ${meta.tone} 70%, var(--foreground))`,
                      }}
                    >
                      <KindIcon aria-hidden className="size-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] leading-5">
                        <span className="font-medium text-foreground">{entry.subject}</span>
                        <span className="text-muted-foreground"> · {entry.detail}</span>
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-[12px] text-muted-foreground">
                        <PersonAvatar seed={actor.email} size={16} />
                        {actor.email}
                      </p>
                    </div>
                    <time
                      dateTime={entry.at}
                      className="shrink-0 pt-0.5 text-end text-[12px] leading-4 whitespace-nowrap text-muted-foreground tabular-nums max-lg:hidden"
                    >
                      {formatDateTime(entry.at)}
                    </time>
                  </div>
                );
                return (
                  <li key={entry.id}>
                    {linkedKey ? (
                      <Link
                        href={`/items/${encodeURIComponent(linkedKey)}`}
                        className="block transition-colors outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                      >
                        {body}
                      </Link>
                    ) : (
                      body
                    )}
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>

        {/* Side column */}
        <div className="flex flex-col gap-5">
          {/* Project team */}
          <Panel className="p-5">
            <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
              <Users aria-hidden className="size-4 text-muted-foreground" />
              Project team
              <span className="rounded-full bg-muted px-1.5 py-0.5 text-[11.5px] font-medium text-muted-foreground">
                {people.length}
              </span>
            </h2>
            <ul className="mt-4 flex flex-col gap-3.5">
              {people.map((person) => (
                <li key={person.id} className="flex items-start gap-3">
                  <PersonAvatar seed={person.email} size={32} className="mt-0.5" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] leading-4 font-medium break-words">{person.name}</p>
                    <p className="mt-0.5 text-[11.5px] leading-4 break-all text-muted-foreground">
                      {person.email}
                    </p>
                  </div>
                  <TonePill tone="var(--muted-foreground)" className="h-5 px-1.5 text-[10.5px]">
                    {person.access}
                  </TonePill>
                </li>
              ))}
            </ul>
            <Link
              href="/access"
              className="mt-4 inline-flex h-6 items-center gap-1 rounded-sm text-[12.5px] font-medium text-alm-blue hover:underline"
            >
              Access
              <ArrowRight aria-hidden className="size-3.5" />
            </Link>
            <Button asChild className="mt-3 w-full">
              <Link href="/board">
                <Columns3 aria-hidden />
                Board
              </Link>
            </Button>
          </Panel>

          {/* Next release */}
          <Panel className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
                <Rocket aria-hidden className="size-4 text-muted-foreground" />
                Next release
              </h2>
              <TonePill tone="var(--alm-blue)" dot>
                {nextRelease.status === "in-progress" ? "In progress" : nextRelease.status}
              </TonePill>
            </div>
            <p className="mt-3 text-[15px] font-semibold">
              {nextRelease.version} · {nextRelease.name}
            </p>
            <p className="mt-1 text-[12.5px] leading-4 text-muted-foreground">
              {nextRelease.theme}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-muted/50 p-3">
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">Target date</p>
                <p className="mt-0.5 text-[13px] font-medium">{formatDate(nextRelease.endDate)}</p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-muted-foreground">Days left</p>
                <p className="mt-0.5 text-[13px] font-medium">
                  {daysToRelease} {daysToRelease === 1 ? "day" : "days"}
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-2 text-[12.5px]">
              <span className="font-medium">Release scope</span>
              <span className="text-muted-foreground">
                {releaseProgress.done} of {releaseProgress.total}{" "}
                {releaseProgress.total === 1 ? "item" : "items"} done
              </span>
            </div>
            <ProgressBar
              className="mt-2"
              value={releaseProgress.percent}
              label="Release readiness"
            />
            <div className="mt-3 flex items-center justify-between gap-2 text-[12.5px] text-muted-foreground">
              <span>
                {pendingReleaseSignOffs} sign-off{pendingReleaseSignOffs === 1 ? "" : "s"} pending
              </span>
              <Link
                href="/releases"
                className="inline-flex h-6 items-center gap-1 rounded-sm font-medium text-alm-blue hover:underline"
              >
                Releases
                <ArrowRight aria-hidden className="size-3.5" />
              </Link>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
