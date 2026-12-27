"use client";

import { MoreHorizontal, Plus } from "@keyline-icons/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/panelo-ui/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/panelo-ui/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/panelo-ui/ui/select";
import { cn } from "@/components/panelo-ui/lib/utils";
import { useApp } from "@/components/alm/app-provider";
import { ITEM_TYPE_META, PriorityPill, STATUS_META, TypePill } from "@/components/alm/item-meta";
import { PageHeader } from "@/components/alm/page-header";
import { PersonAvatar } from "@/components/alm/person-avatar";
import { personById } from "@/data";
import type { Item, ItemStatus, ItemType } from "@/data/types";
import { ITEM_STATUSES, ITEM_TYPES, PRIORITY_RANK, activeSprint, sprintItems } from "@/lib/items";

function BoardCard({ item }: { item: Item }) {
  const { people, setItemStatus } = useApp();
  const typeMeta = ITEM_TYPE_META[item.type];
  const TypeIcon = typeMeta.icon;
  const assignee = personById(people, item.assigneeId);

  const move = (status: ItemStatus) => {
    if (status === item.status) return;
    setItemStatus(item.key, status);
    toast.success(`${item.key} moved to ${STATUS_META[status].label}`, {
      description: item.title,
    });
  };

  return (
    <article className="rounded-xl border border-border/70 bg-card p-3.5 shadow-xs transition-shadow hover:shadow-md">
      <div className="flex items-center gap-2">
        <span
          className="grid size-6 shrink-0 place-items-center rounded-md"
          style={{
            backgroundColor: `color-mix(in oklab, ${typeMeta.tone} 12%, transparent)`,
            color: `color-mix(in oklab, ${typeMeta.tone} 72%, var(--foreground))`,
          }}
        >
          <TypeIcon aria-hidden className="size-3.5" />
        </span>
        <span className="font-mono text-[11.5px] text-muted-foreground">{item.key}</span>
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Actions for ${item.key}`}
            className="ms-auto grid size-7 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <MoreHorizontal aria-hidden className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel className="text-[12px] text-muted-foreground">
              Move {item.key} to
            </DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={item.status}
              onValueChange={(value) => move(value as ItemStatus)}
            >
              {ITEM_STATUSES.map((status) => (
                <DropdownMenuRadioItem key={status} value={status}>
                  {STATUS_META[status].label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={`/items/${encodeURIComponent(item.key)}`}>Open item details</Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <h3 className="mt-2">
        <Link
          href={`/items/${encodeURIComponent(item.key)}`}
          title={item.title}
          className="line-clamp-2 rounded-sm py-0.5 text-[13px] leading-5 font-medium text-foreground transition-colors outline-none hover:text-alm-blue focus-visible:ring-2 focus-visible:ring-ring"
        >
          {item.title}
        </Link>
      </h3>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <PriorityPill priority={item.priority} />
          <TypePill type={item.type} className="hidden sm:inline-flex xl:hidden" />
        </div>
        <PersonAvatar seed={assignee.email} size={24} />
      </div>
    </article>
  );
}

/** Board: kanban columns driven by item status, filterable by type and scope. */
export function BoardView() {
  const { items, sprints } = useApp();
  const [typeFilter, setTypeFilter] = useState<ItemType | "all">("all");
  const [scope, setScope] = useState<"active" | "all">("active");
  const active = activeSprint(sprints);

  const visible = useMemo(() => {
    const inScope =
      scope === "active" && active
        ? sprintItems(items, active.id)
        : items.filter((item) => item.status !== "done");
    const byType =
      typeFilter === "all" ? inScope : inScope.filter((item) => item.type === typeFilter);
    return [...byType].sort(
      (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || a.key.localeCompare(b.key),
    );
  }, [active, items, scope, typeFilter]);

  const typeFilters: { id: ItemType | "all"; label: string }[] = [
    { id: "all", label: "All types" },
    ...ITEM_TYPES.map((type) => ({ id: type, label: ITEM_TYPE_META[type].plural })),
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="Work"
        title="Board"
        description="Follow the flow of the active sprint. Move a card from its menu; status changes update the item and the activity log."
        actions={
          <Button asChild>
            <Link href="/items/new?type=task">
              <Plus aria-hidden />
              New task
            </Link>
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter by item type"
        >
          {typeFilters.map((filter) => {
            const pressed = typeFilter === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={pressed}
                onClick={() => setTypeFilter(filter.id)}
                className={cn(
                  "inline-flex h-8 cursor-pointer items-center rounded-full border px-3 text-[12.5px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  pressed
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[12.5px] text-muted-foreground">Show</span>
          <Select
            value={scope}
            onValueChange={(value) => value && setScope(value as "active" | "all")}
          >
            <SelectTrigger aria-label="Board scope" className="h-8 w-[190px] bg-card text-[12.5px]">
              <SelectValue>
                {scope === "active" && active ? active.name : "All open items"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="active">{active?.name ?? "Active sprint"}</SelectItem>
              <SelectItem value="all">All open items</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {ITEM_STATUSES.map((status) => {
          const columnItems = visible.filter((item) => item.status === status);
          const meta = STATUS_META[status];
          return (
            <section
              key={status}
              aria-label={`${meta.label}: ${columnItems.length} items`}
              className="flex min-h-[420px] flex-col rounded-xl border border-border/70 bg-muted/40 p-3"
            >
              <header className="flex items-center gap-2 px-1 pb-2.5">
                <span
                  aria-hidden
                  className="size-2 rounded-full"
                  style={{ backgroundColor: meta.tone }}
                />
                <h2 className="text-[13px] font-semibold tracking-[-0.01em]">{meta.label}</h2>
                <span className="ms-auto rounded-full bg-card px-2 py-0.5 text-[11.5px] font-medium text-muted-foreground tabular-nums ring-1 ring-border/70">
                  {columnItems.length}
                </span>
              </header>
              {columnItems.length === 0 ? (
                <p className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border px-4 text-center text-[12.5px] text-muted-foreground">
                  Nothing here. Move a card in or create a new item.
                </p>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {columnItems.map((item) => (
                    <BoardCard key={item.key} item={item} />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      <p className="text-[12px] text-muted-foreground">
        Showing {visible.length} item{visible.length === 1 ? "" : "s"}
        {active && scope === "active" ? ` from ${active.name}` : " across the project"}.
      </p>
    </div>
  );
}
