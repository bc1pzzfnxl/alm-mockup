"use client";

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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/components/alm/app-provider";
import { TonePill } from "@/components/alm/item-meta";
import { PageHeader } from "@/components/alm/page-header";
import { PersonAvatar } from "@/components/alm/person-avatar";
import { Panel } from "@/components/alm/ui";
import { personById } from "@/data";
import type { SignOff } from "@/data/types";
import { formatDate, formatDateTime } from "@/lib/format";

type SignOffRow = SignOff;
type SignOffStatus = SignOff["status"];
type SignOffImpact = SignOff["impact"];

const SIGN_OFF_STATUSES: SignOffStatus[] = ["pending", "approved", "rejected"];
const SIGN_OFF_IMPACTS: SignOffImpact[] = ["High", "Medium", "Low"];

const STATUS_META: Record<SignOffStatus, { label: string; tone: string }> = {
  pending: { label: "Pending", tone: "var(--alm-amber)" },
  approved: { label: "Approved", tone: "var(--alm-green)" },
  rejected: { label: "Rejected", tone: "var(--destructive)" },
};

const IMPACT_TONE: Record<SignOffImpact, string> = {
  High: "var(--destructive)",
  Medium: "var(--alm-amber)",
  Low: "var(--muted-foreground)",
};

/** Impact and sign-offs: summary counters, filterable request table and a decision sheet. */
export function SignOffsView() {
  const { signOffs, people, decideSignOff } = useApp();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const rows = useMemo<SignOffRow[]>(() => signOffs.map((signOff) => ({ ...signOff })), [signOffs]);

  const counts = useMemo(() => {
    const next: Record<SignOffStatus, number> = { pending: 0, approved: 0, rejected: 0 };
    for (const signOff of signOffs) next[signOff.status] += 1;
    return next;
  }, [signOffs]);

  const columns = useMemo<Column<SignOffRow>[]>(() => {
    const requesterName = (row: SignOffRow) => personById(people, row.requestedFromId).name;

    return [
      {
        id: "item",
        header: "Item",
        width: 260,
        cell: (row) => (
          <div className="flex min-w-0 flex-col">
            <span className="font-mono text-[11px] leading-4 text-muted-foreground">
              {row.itemKey}
            </span>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setSelectedId(row.id);
              }}
              className="-my-1 cursor-pointer rounded-sm py-1 text-left text-[13px] leading-4 font-medium break-words text-foreground transition-colors outline-none hover:text-alm-blue focus-visible:ring-2 focus-visible:ring-ring"
            >
              {row.title}
            </button>
          </div>
        ),
        sortValue: (row) => row.itemKey,
        text: (row) => `${row.itemKey} ${row.title}`,
      },
      {
        id: "impact",
        header: "Impact",
        width: 104,
        cell: (row) => <TonePill tone={IMPACT_TONE[row.impact]}>{row.impact}</TonePill>,
        sortValue: (row) => row.impact,
        filter: {
          options: SIGN_OFF_IMPACTS.map((impact) => ({
            id: impact,
            label: impact,
            render: <TonePill tone={IMPACT_TONE[impact]}>{impact}</TonePill>,
          })),
          value: (row) => row.impact,
        },
        text: (row) => row.impact,
      },
      {
        id: "requestedFrom",
        header: "Requested from",
        width: 150,
        cell: (row) => {
          const requester = personById(people, row.requestedFromId);
          return (
            <span className="flex min-w-0 items-center gap-2">
              <PersonAvatar seed={requester.email} size={22} />
              <span title={requester.name} className="truncate text-[13px] text-foreground">
                {requester.name}
              </span>
            </span>
          );
        },
        sortValue: requesterName,
        filter: {
          options: people.map((person) => ({ id: person.id, label: person.name })),
          value: (row) => row.requestedFromId,
        },
        text: requesterName,
      },
      {
        id: "status",
        header: "Status",
        width: 116,
        cell: (row) => (
          <TonePill tone={STATUS_META[row.status].tone} dot>
            {STATUS_META[row.status].label}
          </TonePill>
        ),
        sortValue: (row) => row.status,
        filter: {
          options: SIGN_OFF_STATUSES.map((status) => ({
            id: status,
            label: STATUS_META[status].label,
            render: (
              <TonePill tone={STATUS_META[status].tone} dot>
                {STATUS_META[status].label}
              </TonePill>
            ),
          })),
          value: (row) => row.status,
        },
        text: (row) => STATUS_META[row.status].label,
      },
      {
        id: "requested",
        header: "Requested",
        width: 104,
        align: "end",
        cell: (row) => (
          <span className="text-[12.5px] whitespace-nowrap text-muted-foreground tabular-nums">
            {formatDate(row.requestedAt)}
          </span>
        ),
        sortValue: (row) => row.requestedAt,
        text: (row) => formatDate(row.requestedAt),
      },
    ];
  }, [people]);

  const views = useMemo<View[]>(
    () => [
      { id: "all", label: "All requests" },
      { id: "pending", label: "Needs decision", filters: { status: ["pending"] } },
      { id: "approved", label: "Approved", filters: { status: ["approved"] } },
      { id: "rejected", label: "Rejected", filters: { status: ["rejected"] } },
    ],
    [],
  );

  const selected = selectedId ? signOffs.find((signOff) => signOff.id === selectedId) : undefined;
  const requester = selected ? personById(people, selected.requestedFromId) : undefined;

  const closeSheet = () => {
    setSelectedId(null);
    setNote("");
  };

  const decide = (decision: "approved" | "rejected") => {
    if (!selected) return;
    const { id, itemKey } = selected;
    decideSignOff(id, decision, note);
    toast.success(
      decision === "approved"
        ? `Sign-off approved for ${itemKey}`
        : `Sign-off rejected for ${itemKey}`,
    );
    closeSheet();
  };

  return (
    <>
      <div className="flex flex-col gap-5">
        <PageHeader
          eyebrow="Governance"
          title="Impact and sign-offs"
          description="Review what a change touches and record the reviewer decision before an approved requirement moves."
        />

        <section aria-label="Sign-off summary" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SIGN_OFF_STATUSES.map((status) => {
            const meta = STATUS_META[status];
            return (
              <Panel key={status} className="flex flex-col gap-1.5 p-4">
                <p className="flex items-center gap-2 text-[12.5px] font-medium text-muted-foreground">
                  <span
                    aria-hidden
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: meta.tone }}
                  />
                  {meta.label}
                </p>
                <p className="text-[26px] leading-none font-semibold tracking-[-0.02em] tabular-nums">
                  {counts[status]}
                </p>
              </Panel>
            );
          })}
        </section>

        <div className="overflow-hidden rounded-xl border border-border/70 bg-card text-card-foreground shadow-xs">
          <RecordsTable<SignOffRow>
            headingLevel="h2"
            title="Sign-off requests"
            description="Changes waiting for a reviewer decision, with the impact they carry. Open a request to approve or reject it."
            rows={rows}
            columns={columns}
            views={views}
            defaultView="all"
            exportName="sign-offs"
            pageSize={10}
            onRowClick={(row) => {
              setSelectedId(row.id);
              setNote("");
            }}
          />
        </div>
      </div>

      <Sheet
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) closeSheet();
        }}
        side="right"
      >
        <SheetContent className="w-[440px] max-w-[92vw] overflow-y-auto bg-card p-0">
          {selected && requester ? (
            <>
              <SheetHeader className="border-b border-border/70 px-5 py-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[12px] text-muted-foreground">
                    {selected.itemKey}
                  </span>
                  <TonePill tone={STATUS_META[selected.status].tone} dot className="ms-auto">
                    {STATUS_META[selected.status].label}
                  </TonePill>
                </div>
                <SheetTitle className="mt-1 text-[17px] leading-6 font-semibold tracking-[-0.01em] break-words">
                  {selected.title}
                </SheetTitle>
                <SheetDescription className="text-[13px] leading-5">
                  {selected.summary}
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-5 px-5 py-5">
                <dl className="flex flex-col divide-y divide-border/60 text-[12.5px]">
                  <div className="flex items-start justify-between gap-4 pb-3">
                    <dt className="shrink-0 text-muted-foreground">Impact</dt>
                    <dd>
                      <TonePill tone={IMPACT_TONE[selected.impact]}>{selected.impact}</TonePill>
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-3">
                    <dt className="shrink-0 text-muted-foreground">Requested from</dt>
                    <dd className="flex min-w-0 items-start gap-2 text-end">
                      <PersonAvatar seed={requester.email} size={24} />
                      <span className="min-w-0">
                        <span className="block font-medium text-foreground">{requester.name}</span>
                        <span className="block text-[11.5px] text-muted-foreground">
                          {requester.jobTitle}
                        </span>
                        <span className="block text-[11.5px] break-all text-muted-foreground">
                          {requester.email}
                        </span>
                      </span>
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 pt-3">
                    <dt className="shrink-0 text-muted-foreground">Requested on</dt>
                    <dd className="text-end font-medium tabular-nums">
                      {formatDateTime(selected.requestedAt)}
                    </dd>
                  </div>
                </dl>

                <div>
                  <p className="text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                    Summary
                  </p>
                  <p className="mt-2 rounded-lg border border-border/70 bg-muted/40 p-3.5 text-[13px] leading-5 text-foreground">
                    {selected.summary}
                  </p>
                </div>

                {selected.note ? (
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                      Decision note
                    </p>
                    <p className="mt-2 rounded-lg border border-border/70 bg-muted/40 p-3.5 text-[13px] leading-5 text-foreground">
                      {selected.note}
                    </p>
                  </div>
                ) : null}

                {selected.status === "pending" ? (
                  <div className="flex flex-col gap-3 border-t border-border/70 pt-4">
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="decision-note">Decision note (optional)</Label>
                      <Textarea
                        id="decision-note"
                        value={note}
                        onChange={(event) => setNote(event.target.value)}
                        placeholder="e.g. Reviewed the impact with QA; approved for 1.4."
                        rows={3}
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" className="flex-1" onClick={() => decide("approved")}>
                        Approve sign-off
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        onClick={() => decide("rejected")}
                      >
                        Reject
                      </Button>
                    </div>
                    <p className="text-[12px] leading-4 text-muted-foreground">
                      The decision and its note are recorded in the activity log.
                    </p>
                  </div>
                ) : selected.decidedAt ? (
                  <p className="border-t border-border/70 pt-4 text-[12.5px] text-muted-foreground">
                    Decided on {formatDate(selected.decidedAt)}
                  </p>
                ) : null}
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
