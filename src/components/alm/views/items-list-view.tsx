"use client";

import { Plus } from "@keyline-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";

import { RecordsTable, type Column, type View } from "@/components/panelo-ui/blocks/tables/two";
import { Button } from "@/components/panelo-ui/ui/button";
import { useApp } from "@/components/alm/app-provider";
import {
  ITEM_TYPE_META,
  PRIORITY_META,
  PriorityPill,
  RESULT_META,
  ResultPill,
  STATUS_META,
  StatusPill,
} from "@/components/alm/item-meta";
import { PersonAvatar } from "@/components/alm/person-avatar";
import { personById } from "@/data";
import type { Item, ItemType } from "@/data/types";
import { formatDate } from "@/lib/format";
import { ITEM_STATUSES, PRIORITIES, PRIORITY_RANK } from "@/lib/items";

type ItemRow = Item & { id: string };

const DESCRIPTIONS: Record<ItemType, string> = {
  requirement:
    "What the project platform must do, with status, priority and ownership. Open a row to see its details and revisions.",
  task: "Planned implementation work across the active sprint, upcoming sprints and the backlog.",
  defect: "Bugs and deviations found in testing or reported by the project team.",
  "test-case": "Reusable checks with their last execution result and linked owner.",
};

/**
 * Item list shared by /requirements, /tasks, /defects and /test-cases.
 * Built on Panelo's RecordsTable: saved views, filters, sort, search, CSV export.
 */
export function ItemsListView({ type }: { type: ItemType }) {
  const { items, people, sprints, project } = useApp();
  const router = useRouter();
  const meta = ITEM_TYPE_META[type];

  const rows = useMemo<ItemRow[]>(
    () => items.filter((item) => item.type === type).map((item) => ({ ...item, id: item.key })),
    [items, type],
  );

  const columns = useMemo<Column<ItemRow>[]>(() => {
    const sprintName = (row: ItemRow) =>
      sprints.find((sprint) => sprint.id === row.sprintId)?.name ?? "Backlog";

    const list: Column<ItemRow>[] = [
      {
        id: "title",
        header: "Title",
        width: 260,
        cell: (row) => (
          <div className="flex min-w-0 flex-col py-0.5">
            <Link
              href={`/items/${encodeURIComponent(row.key)}`}
              onClick={(event) => event.stopPropagation()}
              className="-my-0.5 cursor-pointer rounded-sm py-0.5 text-left text-[13px] leading-5 font-medium break-words text-foreground transition-colors outline-none hover:text-alm-blue focus-visible:ring-2 focus-visible:ring-ring"
            >
              {row.title}
            </Link>
            <span className="mt-0.5 font-mono text-[11px] leading-4 text-muted-foreground">
              {row.key}
            </span>
          </div>
        ),
        sortValue: (row) => row.title,
        text: (row) => `${row.key} ${row.title}`,
      },
      {
        id: "status",
        header: "Status",
        width: 108,
        cell: (row) => <StatusPill status={row.status} />,
        sortValue: (row) => row.status,
        filter: {
          options: ITEM_STATUSES.map((status) => ({
            id: status,
            label: STATUS_META[status].label,
            render: <StatusPill status={status} />,
          })),
          value: (row) => row.status,
        },
        text: (row) => STATUS_META[row.status].label,
      },
      {
        id: "priority",
        header: "Priority",
        width: 104,
        cell: (row) => <PriorityPill priority={row.priority} />,
        sortValue: (row) => PRIORITY_RANK[row.priority],
        filter: {
          options: PRIORITIES.map((priority) => ({
            id: priority,
            label: PRIORITY_META[priority].label,
            render: <PriorityPill priority={priority} />,
          })),
          value: (row) => row.priority,
        },
        text: (row) => PRIORITY_META[row.priority].label,
      },
      {
        id: "assignee",
        header: "Assignee",
        width: 156,
        cell: (row) => {
          const person = personById(people, row.assigneeId);
          return (
            <span className="flex min-w-0 items-center gap-2">
              <PersonAvatar seed={person.email} size={22} />
              <span title={person.name} className="truncate text-[13px] text-foreground">
                {person.name}
              </span>
            </span>
          );
        },
        sortValue: (row) => personById(people, row.assigneeId).name,
        filter: {
          options: people.map((person) => ({
            id: person.id,
            label: person.name,
          })),
          value: (row) => row.assigneeId,
        },
        text: (row) => personById(people, row.assigneeId).name,
      },
      {
        id: "sprint",
        header: "Sprint",
        width: 160,
        cell: (row) => (
          <span title={sprintName(row)} className="truncate text-[13px] text-muted-foreground">
            {sprintName(row)}
          </span>
        ),
        sortValue: (row) => sprintName(row),
        filter: {
          options: [
            ...sprints.map((sprint) => ({ id: sprint.id, label: sprint.name })),
            { id: "none", label: "Backlog" },
          ],
          value: (row) => row.sprintId ?? "none",
        },
        text: (row) => sprintName(row),
      },
    ];

    if (type === "test-case") {
      list.push({
        id: "result",
        header: "Last result",
        width: 112,
        cell: (row) =>
          row.result ? (
            <ResultPill result={row.result} />
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
        sortValue: (row) => row.result ?? "not-run",
        filter: {
          options: (Object.keys(RESULT_META) as Array<keyof typeof RESULT_META>).map((result) => ({
            id: result,
            label: RESULT_META[result].label,
            render: <ResultPill result={result} />,
          })),
          value: (row) => row.result ?? "not-run",
        },
        text: (row) => RESULT_META[row.result ?? "not-run"].label,
      });
    }

    list.push({
      id: "updated",
      header: "Updated",
      width: 104,
      align: "end",
      cell: (row) => (
        <span className="text-[12.5px] whitespace-nowrap text-muted-foreground tabular-nums">
          {formatDate(row.updatedAt)}
        </span>
      ),
      sortValue: (row) => row.updatedAt,
      text: (row) => formatDate(row.updatedAt),
    });

    return list;
  }, [people, sprints, type]);

  const views = useMemo<View[]>(() => {
    const list: View[] = [
      { id: "all", label: `All ${meta.plural.toLowerCase()}` },
      ...ITEM_STATUSES.map((status) => ({
        id: status,
        label: STATUS_META[status].label,
        filters: { status: [status] },
      })),
    ];
    if (type === "test-case") {
      list.push(
        { id: "failed", label: "Failed", filters: { result: ["failed"] } },
        { id: "passed", label: "Passed", filters: { result: ["passed"] } },
      );
    }
    return list;
  }, [meta.plural, type]);

  return (
    <div className="h-[calc(100svh-120px)] min-h-[560px] overflow-hidden rounded-xl bg-card text-card-foreground ring-1 ring-border/70">
      <RecordsTable<ItemRow>
        title={meta.plural}
        description={
          type === "requirement"
            ? `What the ${project.name} platform must do, with status, priority and ownership. Open a row to see its details and revisions.`
            : DESCRIPTIONS[type]
        }
        actions={
          <Button asChild size="sm" className="h-8 px-3">
            <Link href={`/items/new?type=${type}`}>
              <Plus aria-hidden className="size-3.5" />
              New {meta.label.toLowerCase()}
            </Link>
          </Button>
        }
        rows={rows}
        columns={columns}
        views={views}
        defaultView="all"
        onRowClick={(row) => router.push(`/items/${encodeURIComponent(row.key)}`)}
        exportName={type === "test-case" ? "test-cases" : `${type}s`}
        pageSize={10}
      />
    </div>
  );
}
