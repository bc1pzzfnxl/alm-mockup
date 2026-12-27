"use client";

import { CalendarDays, Plus } from "@keyline-icons/react";
import Link from "next/link";
import { toast } from "sonner";

import { Button } from "@/components/panelo-ui/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/panelo-ui/ui/dropdown-menu";
import { cn } from "@/components/panelo-ui/lib/utils";
import { useApp } from "@/components/alm/app-provider";
import { ITEM_TYPE_META, PriorityPill, StatusPill, TonePill } from "@/components/alm/item-meta";
import { PageHeader } from "@/components/alm/page-header";
import { PersonAvatar } from "@/components/alm/person-avatar";
import { Panel, ProgressBar } from "@/components/alm/ui";
import { personById } from "@/data";
import type { Item, Sprint } from "@/data/types";
import { formatRange } from "@/lib/format";
import { PRIORITY_RANK, STATUS_RANK, progressOf, sprintItems } from "@/lib/items";

const SPRINT_STATUS: Record<Sprint["status"], { label: string; tone: string }> = {
  active: { label: "Active", tone: "var(--alm-green)" },
  planned: { label: "Planned", tone: "var(--alm-blue)" },
  completed: { label: "Completed", tone: "var(--muted-foreground)" },
};

const shortSprint = (sprint: Sprint | undefined) =>
  sprint ? (sprint.name.split("·")[0]?.trim() ?? sprint.name) : "Backlog";

function sortForPlanning(list: Item[]): Item[] {
  return [...list].sort(
    (a, b) =>
      STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
      PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
      a.key.localeCompare(b.key),
  );
}

function BacklogRow({ item, sprints }: { item: Item; sprints: Sprint[] }) {
  const { people, setItemSprint } = useApp();
  const typeMeta = ITEM_TYPE_META[item.type];
  const TypeIcon = typeMeta.icon;
  const assignee = personById(people, item.assigneeId);
  const currentSprint = sprints.find((sprint) => sprint.id === item.sprintId);

  const move = (value: string) => {
    const nextSprintId = value === "none" ? null : value;
    setItemSprint(item.key, nextSprintId);
    const next = sprints.find((sprint) => sprint.id === nextSprintId);
    toast.success(`${item.key} moved`, {
      description: next ? `Now in ${next.name}.` : "Now in the backlog.",
    });
  };

  return (
    <li className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-muted/30 sm:px-5">
      <span
        className="grid size-8 shrink-0 place-items-center rounded-lg"
        style={{
          backgroundColor: `color-mix(in oklab, ${typeMeta.tone} 12%, transparent)`,
          color: `color-mix(in oklab, ${typeMeta.tone} 72%, var(--foreground))`,
        }}
      >
        <TypeIcon aria-hidden className="size-4" />
      </span>
      <span className="w-[52px] shrink-0 font-mono text-[11.5px] text-muted-foreground">
        {item.key}
      </span>
      <Link
        href={`/items/${encodeURIComponent(item.key)}`}
        title={item.title}
        className="min-w-0 flex-1 truncate rounded-sm py-1 text-[13px] font-medium text-foreground transition-colors outline-none hover:text-alm-blue focus-visible:ring-2 focus-visible:ring-ring"
      >
        {item.title}
      </Link>
      <StatusPill status={item.status} className="hidden md:inline-flex" />
      <PriorityPill priority={item.priority} className="hidden xl:inline-flex" />
      <span className="hidden sm:inline-flex">
        <PersonAvatar seed={assignee.email} size={24} />
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Sprint for ${item.key}: ${shortSprint(currentSprint)}`}
          className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-border/70 bg-card px-2 text-[12px] font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          {shortSprint(currentSprint)}
          <span aria-hidden>▾</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel className="text-[12px] text-muted-foreground">
            Move {item.key} to
          </DropdownMenuLabel>
          <DropdownMenuRadioGroup value={item.sprintId ?? "none"} onValueChange={move}>
            <DropdownMenuRadioItem value="none">Backlog</DropdownMenuRadioItem>
            {sprints.map((sprint) => (
              <DropdownMenuRadioItem key={sprint.id} value={sprint.id}>
                {sprint.name}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
}

function SprintSection({
  title,
  tone,
  meta,
  items,
  sprints,
  emptyText,
}: {
  title: string;
  tone?: string;
  meta: string;
  items: Item[];
  sprints: Sprint[];
  emptyText: string;
}) {
  return (
    <Panel as="section" className="overflow-hidden">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-border/70 px-4 py-3.5 sm:px-5">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
          {tone ? (
            <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: tone }} />
          ) : null}
          {title}
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11.5px] font-medium text-muted-foreground tabular-nums">
            {items.length}
          </span>
        </h2>
        <p className="text-[12.5px] text-muted-foreground">{meta}</p>
      </div>
      {items.length === 0 ? (
        <p className="px-5 py-6 text-[13px] text-muted-foreground">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-border/60">
          {items.map((item) => (
            <BacklogRow key={item.key} item={item} sprints={sprints} />
          ))}
        </ul>
      )}
    </Panel>
  );
}

/** Backlog and sprints: sprint cards, active sprint, next sprint and the unscheduled backlog. */
export function BacklogView() {
  const { items, sprints } = useApp();

  const active = sprints.find((sprint) => sprint.status === "active");
  const planned = sprints.find((sprint) => sprint.status === "planned");
  const backlog = sortForPlanning(items.filter((item) => !item.sprintId));

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="Work"
        title="Backlog and sprints"
        description="Time-boxed sprints move work out of the backlog. Move an item between sprints from its row menu."
        actions={
          <Button asChild>
            <Link href="/items/new?type=task">
              <Plus aria-hidden />
              New task
            </Link>
          </Button>
        }
      />

      <section aria-label="Sprints" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {sprints.map((sprint) => {
          const list = sprintItems(items, sprint.id);
          const progress = progressOf(list);
          const status = SPRINT_STATUS[sprint.status];
          const activeCard = sprint.status === "active";
          return (
            <Panel
              key={sprint.id}
              className={cn(
                "flex flex-col p-4 sm:p-5",
                activeCard && "border-primary/45 ring-2 ring-primary/15",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="truncate text-[14px] font-semibold tracking-[-0.01em]">
                  {sprint.name}
                </h2>
                <TonePill tone={status.tone} dot>
                  {status.label}
                </TonePill>
              </div>
              <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-muted-foreground">
                <CalendarDays aria-hidden className="size-3.5" />
                {formatRange(sprint.startDate, sprint.endDate)}
              </p>
              <p className="mt-2 line-clamp-2 text-[12.5px] leading-5 text-muted-foreground">
                {sprint.goal}
              </p>
              <div className="mt-auto pt-4">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-medium">{progress.percent}% done</span>
                  <span className="text-muted-foreground">
                    {progress.done} of {progress.total} items
                  </span>
                </div>
                <ProgressBar
                  className="mt-2"
                  value={progress.percent}
                  label={`${sprint.name} progress`}
                />
              </div>
            </Panel>
          );
        })}
      </section>

      <div className="flex flex-col gap-5">
        {active ? (
          <SprintSection
            title={active.name}
            tone="var(--alm-green)"
            meta={`${active.goal} · ends ${formatRange(active.startDate, active.endDate).split(" – ")[1]}`}
            items={sortForPlanning(sprintItems(items, active.id))}
            sprints={sprints}
            emptyText="No items in this sprint yet. Move some from the backlog."
          />
        ) : null}
        {planned ? (
          <SprintSection
            title={planned.name}
            tone="var(--alm-blue)"
            meta={planned.goal}
            items={sortForPlanning(sprintItems(items, planned.id))}
            sprints={sprints}
            emptyText="Nothing planned yet. Move items here from the backlog."
          />
        ) : null}
        <SprintSection
          title="Backlog"
          meta="Unscheduled work, ordered by status then priority."
          items={backlog}
          sprints={sprints}
          emptyText="The backlog is empty. Create a task to add work."
        />
      </div>
    </div>
  );
}
