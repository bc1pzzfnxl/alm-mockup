"use client";

import { FlaskConical } from "@keyline-icons/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { RecordsTable, type Column, type View } from "@/components/panelo-ui/blocks/tables/two";
import { Button } from "@/components/panelo-ui/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/panelo-ui/ui/sheet";
import { useApp } from "@/components/alm/app-provider";
import { RESULT_META, ResultPill } from "@/components/alm/item-meta";
import { PersonAvatar } from "@/components/alm/person-avatar";
import { personById } from "@/data";
import type { AcceptanceTest, TestResult } from "@/data/types";
import { formatDateTime } from "@/lib/format";

type AcceptanceRow = AcceptanceTest & { id: string };

const RESULTS: TestResult[] = ["passed", "failed", "not-run"];

/** Acceptance tests: filterable table plus a detail sheet where a test can be run (passed / failed / reset). */
export function AcceptanceTestsView() {
  const { acceptanceTests, items, people, setAcceptanceStatus } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const rows = useMemo<AcceptanceRow[]>(
    () => acceptanceTests.map((test) => ({ ...test, id: test.id })),
    [acceptanceTests],
  );

  const requirements = useMemo(() => items.filter((item) => item.type === "requirement"), [items]);

  const columns = useMemo<Column<AcceptanceRow>[]>(() => {
    const ownerName = (row: AcceptanceRow) => personById(people, row.ownerId).name;
    return [
      {
        id: "title",
        header: "Scenario",
        width: 280,
        cell: (row) => (
          <div className="flex min-w-0 flex-col py-0.5">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setSelectedId(row.id);
              }}
              className="-my-0.5 cursor-pointer rounded-sm py-0.5 text-left text-[13px] leading-5 font-medium break-words text-foreground transition-colors outline-none hover:text-alm-blue focus-visible:ring-2 focus-visible:ring-ring"
            >
              {row.title}
            </button>
            <span className="mt-0.5 font-mono text-[11px] leading-4 text-muted-foreground">
              {row.key}
            </span>
          </div>
        ),
        sortValue: (row) => row.title,
        text: (row) => `${row.key} ${row.title}`,
      },
      {
        id: "requirement",
        header: "Requirement",
        width: 132,
        cell: (row) => (
          <span className="font-mono text-[11.5px] whitespace-nowrap text-muted-foreground">
            {row.requirementKey}
          </span>
        ),
        sortValue: (row) => row.requirementKey,
        filter: {
          options: requirements.map((item) => ({
            id: item.key,
            label: `${item.key} · ${item.title}`,
          })),
          value: (row) => row.requirementKey,
        },
        text: (row) => row.requirementKey,
      },
      {
        id: "status",
        header: "Status",
        width: 112,
        cell: (row) => <ResultPill result={row.status} />,
        sortValue: (row) => row.status,
        filter: {
          options: RESULTS.map((result) => ({
            id: result,
            label: RESULT_META[result].label,
            render: <ResultPill result={result} />,
          })),
          value: (row) => row.status,
        },
        text: (row) => RESULT_META[row.status].label,
      },
      {
        id: "owner",
        header: "Owner",
        width: 156,
        cell: (row) => {
          const owner = personById(people, row.ownerId);
          return (
            <span className="flex min-w-0 items-center gap-2">
              <PersonAvatar seed={owner.email} size={22} />
              <span title={owner.name} className="truncate text-[13px] text-foreground">
                {owner.name}
              </span>
            </span>
          );
        },
        sortValue: ownerName,
        filter: {
          options: people.map((person) => ({ id: person.id, label: person.name })),
          value: (row) => row.ownerId,
        },
        text: ownerName,
      },
      {
        id: "lastRun",
        header: "Last run",
        width: 150,
        align: "end",
        cell: (row) => (
          <span className="text-[12.5px] whitespace-nowrap text-muted-foreground tabular-nums">
            {row.lastRunAt ? formatDateTime(row.lastRunAt) : "Never"}
          </span>
        ),
        sortValue: (row) => row.lastRunAt ?? "",
        text: (row) => (row.lastRunAt ? formatDateTime(row.lastRunAt) : "Never"),
      },
    ];
  }, [people, requirements]);

  const views = useMemo<View[]>(
    () => [
      { id: "all", label: "All scenarios" },
      ...RESULTS.map((result) => ({
        id: result,
        label: RESULT_META[result].label,
        filters: { status: [result] },
      })),
    ],
    [],
  );

  const selected = selectedId ? acceptanceTests.find((test) => test.id === selectedId) : undefined;
  const selectedOwner = selected ? personById(people, selected.ownerId) : undefined;
  const selectedRequirement = selected
    ? items.find((item) => item.key === selected.requirementKey)
    : undefined;

  const run = (test: AcceptanceTest, result: TestResult) => {
    setAcceptanceStatus(test.id, result);
    if (result === "not-run") {
      toast(`${test.key} reset`, { description: "Marked as not run." });
    } else {
      toast.success(`${test.key} marked as ${result}`, {
        description: RESULT_META[result].label,
      });
    }
  };

  return (
    <>
      <div className="h-[calc(100svh-120px)] min-h-[560px] overflow-hidden rounded-xl border border-border/70 bg-card text-card-foreground shadow-xs">
        <RecordsTable<AcceptanceRow>
          title="Acceptance tests"
          description="End-to-end scenarios that prove a requirement is satisfied. Open a row to read the scenario and record a run."
          rows={rows}
          columns={columns}
          views={views}
          defaultView="all"
          exportName="acceptance-tests"
          pageSize={10}
          onRowClick={(row) => setSelectedId(row.id)}
        />
      </div>

      <Sheet
        open={Boolean(selected)}
        onOpenChange={(open) => (open ? undefined : setSelectedId(null))}
        side="right"
      >
        <SheetContent className="w-[420px] max-w-[92vw] overflow-y-auto bg-card p-0">
          {selected && selectedOwner ? (
            <>
              <SheetHeader className="border-b border-border/70 px-5 py-4">
                <div className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-lg bg-tone-green-bg text-tone-green-fg">
                    <FlaskConical aria-hidden className="size-4" />
                  </span>
                  <span className="font-mono text-[12px] text-muted-foreground">
                    {selected.key}
                  </span>
                  <ResultPill result={selected.status} className="ms-auto" />
                </div>
                <SheetTitle className="mt-1 text-[17px] leading-6 font-semibold tracking-[-0.01em]">
                  {selected.title}
                </SheetTitle>
                <SheetDescription className="text-[13px] leading-5">
                  Linked to requirement{" "}
                  <span className="font-mono text-foreground">{selected.requirementKey}</span>
                  {selectedRequirement ? ` — ${selectedRequirement.title}` : ""}
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-5 px-5 py-5">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                    Scenario
                  </p>
                  <p className="mt-2 rounded-lg border border-border/70 bg-muted/40 p-3.5 text-[13px] leading-5 text-foreground">
                    {selected.scenario}
                  </p>
                </div>

                <dl className="grid grid-cols-2 gap-4 text-[12.5px]">
                  <div>
                    <dt className="text-muted-foreground">Owner</dt>
                    <dd className="mt-1 flex items-center gap-2 font-medium">
                      <PersonAvatar seed={selectedOwner.email} size={22} />
                      {selectedOwner.name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Last run</dt>
                    <dd className="mt-1 font-medium tabular-nums">
                      {selected.lastRunAt ? formatDateTime(selected.lastRunAt) : "Never run"}
                    </dd>
                  </div>
                </dl>

                <div className="border-t border-border/70 pt-4">
                  <p className="text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                    Record a run
                  </p>
                  <div className="mt-3 flex flex-col gap-2">
                    <Button
                      type="button"
                      onClick={() => run(selected, "passed")}
                      disabled={selected.status === "passed"}
                    >
                      {selected.status === "passed" ? "Passed" : "Mark as passed"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => run(selected, "failed")}
                      disabled={selected.status === "failed"}
                    >
                      {selected.status === "failed" ? "Failed" : "Mark as failed"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => run(selected, "not-run")}
                      disabled={selected.status === "not-run"}
                    >
                      Reset to not run
                    </Button>
                  </div>
                  <p className="mt-3 text-[12px] leading-4 text-muted-foreground">
                    Recording a run updates the scenario and adds an entry to the activity log.
                  </p>
                </div>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
