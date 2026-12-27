"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";

import { RecordsTable, type Column, type View } from "@/components/panelo-ui/blocks/tables/two";
import { useApp } from "@/components/alm/app-provider";
import { ACTIVITY_KIND_META, TonePill } from "@/components/alm/item-meta";
import { PersonAvatar } from "@/components/alm/person-avatar";
import { personById } from "@/data";
import type { ActivityEntry, ActivityKind } from "@/data/types";
import { formatDateTime } from "@/lib/format";

type ActivityRow = ActivityEntry & { id: string };

const KINDS = Object.keys(ACTIVITY_KIND_META) as ActivityKind[];

/** Activity log: Panelo's RecordsTable over the shared activity feed. */
export function ActivityView() {
  const { activity, people, items } = useApp();
  const router = useRouter();

  const rows = useMemo<ActivityRow[]>(
    () => activity.map((entry) => ({ ...entry, id: entry.id })),
    [activity],
  );

  const columns = useMemo<Column<ActivityRow>[]>(() => {
    const actorName = (row: ActivityRow) => personById(people, row.actorId).name;

    return [
      {
        id: "when",
        header: "When",
        width: 150,
        cell: (row) => (
          <span className="text-[12.5px] whitespace-nowrap text-muted-foreground tabular-nums">
            {formatDateTime(row.at)}
          </span>
        ),
        sortValue: (row) => row.at,
        text: (row) => formatDateTime(row.at),
      },
      {
        id: "activity",
        header: "Activity",
        width: 300,
        cell: (row) => {
          const meta = ACTIVITY_KIND_META[row.kind];
          const KindIcon = meta.icon;
          const linked =
            row.subjectKey !== null && items.some((item) => item.key === row.subjectKey);
          return (
            <div className="flex min-w-0 items-start gap-2.5 py-0.5">
              <span
                className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg"
                style={{
                  backgroundColor: `color-mix(in oklab, ${meta.tone} 11%, transparent)`,
                  color: `color-mix(in oklab, ${meta.tone} 70%, var(--foreground))`,
                }}
              >
                <KindIcon aria-hidden className="size-3.5" />
              </span>
              <span className="min-w-0">
                {linked && row.subjectKey ? (
                  <Link
                    href={`/items/${encodeURIComponent(row.subjectKey)}`}
                    onClick={(event) => event.stopPropagation()}
                    className="-my-0.5 block cursor-pointer rounded-sm py-0.5 text-[13px] leading-5 font-medium text-foreground transition-colors outline-none hover:text-alm-blue focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {row.subject}
                  </Link>
                ) : (
                  <span className="block text-[13px] leading-5 font-medium text-foreground">
                    {row.subject}
                  </span>
                )}
                <span className="mt-0.5 block text-[12px] leading-4 text-muted-foreground">
                  {row.detail}
                </span>
              </span>
            </div>
          );
        },
        sortValue: (row) => row.subject,
        text: (row) => `${row.subject} ${row.detail}`,
      },
      {
        id: "kind",
        header: "Type",
        width: 124,
        cell: (row) => {
          const meta = ACTIVITY_KIND_META[row.kind];
          return <TonePill tone={meta.tone}>{meta.label}</TonePill>;
        },
        sortValue: (row) => row.kind,
        filter: {
          options: KINDS.map((kind) => ({
            id: kind,
            label: ACTIVITY_KIND_META[kind].label,
          })),
          value: (row) => row.kind,
        },
        text: (row) => ACTIVITY_KIND_META[row.kind].label,
      },
      {
        id: "actor",
        header: "Actor",
        width: 160,
        cell: (row) => {
          const actor = personById(people, row.actorId);
          return (
            <span className="flex min-w-0 items-center gap-2">
              <PersonAvatar seed={actor.email} size={22} />
              <span title={actor.name} className="truncate text-[13px] text-foreground">
                {actor.name}
              </span>
            </span>
          );
        },
        sortValue: actorName,
        filter: {
          options: people.map((person) => ({ id: person.id, label: person.name })),
          value: (row) => row.actorId,
        },
        text: actorName,
      },
      {
        id: "reference",
        header: "Reference",
        width: 100,
        cell: (row) =>
          row.subjectKey ? (
            <span className="font-mono text-[11.5px] text-muted-foreground">
              {row.subjectKey.startsWith("doc-") ? "Document" : row.subjectKey}
            </span>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
        sortValue: (row) => row.subjectKey ?? "",
        text: (row) => row.subjectKey ?? "",
      },
    ];
  }, [items, people]);

  const views = useMemo<View[]>(
    () => [
      { id: "all", label: "All entries" },
      { id: "created", label: "Created", filters: { kind: ["created"] } },
      {
        id: "changed",
        label: "Changes",
        filters: { kind: ["updated", "moved", "deleted"] },
      },
      { id: "signoffs", label: "Sign-offs", filters: { kind: ["signed-off"] } },
      { id: "released", label: "Releases", filters: { kind: ["released"] } },
    ],
    [],
  );

  return (
    <div className="h-[calc(100svh-120px)] min-h-[560px] overflow-hidden rounded-xl border border-border/70 bg-card text-card-foreground shadow-xs">
      <RecordsTable<ActivityRow>
        title="Activity log"
        description="Every recorded change in Mistral, newest first. Filter by type or actor, search across entries, and export the visible rows."
        rows={rows}
        columns={columns}
        views={views}
        defaultView="all"
        exportName="activity-log"
        pageSize={10}
        onRowClick={(row) => {
          if (row.subjectKey && items.some((item) => item.key === row.subjectKey)) {
            router.push(`/items/${encodeURIComponent(row.subjectKey)}`);
          }
        }}
      />
    </div>
  );
}
