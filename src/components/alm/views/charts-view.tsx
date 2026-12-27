"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { PieChart } from "@/components/panelo-ui/blocks/charts/pie-chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/panelo-ui/ui/select";
import { useApp } from "@/components/alm/app-provider";
import { PRIORITY_META } from "@/components/alm/item-meta";
import { PageHeader } from "@/components/alm/page-header";
import { Panel, ProgressBar } from "@/components/alm/ui";
import { PRIORITY_RANK, countByStatus, requirementCoverage } from "@/lib/items";
import { PRIORITIES } from "@/lib/items";

type Period = "30" | "90";

const PERIOD_LABEL: Record<Period, string> = {
  "30": "Last 30 days",
  "90": "Last 90 days",
};

/** Deterministic weekly defect flow for the two period presets. */
const DEFECT_TREND: Record<Period, { label: string; opened: number; resolved: number }[]> = {
  "30": [
    { label: "W1", opened: 3, resolved: 1 },
    { label: "W2", opened: 2, resolved: 2 },
    { label: "W3", opened: 1, resolved: 2 },
    { label: "W4", opened: 2, resolved: 3 },
  ],
  "90": [
    { label: "W1", opened: 4, resolved: 1 },
    { label: "W2", opened: 2, resolved: 2 },
    { label: "W3", opened: 3, resolved: 2 },
    { label: "W4", opened: 1, resolved: 3 },
    { label: "W5", opened: 3, resolved: 2 },
    { label: "W6", opened: 2, resolved: 3 },
    { label: "W7", opened: 1, resolved: 2 },
    { label: "W8", opened: 2, resolved: 3 },
  ],
};

/** Historical pass rate, ending on the current seeded pass rate. */
const PASS_TREND: Record<Period, number[]> = {
  "30": [58, 61, 60, 63, 67],
  "90": [52, 55, 54, 58, 60, 61, 63, 67],
};

function DefectTrendChart({
  data,
}: {
  data: { label: string; opened: number; resolved: number }[];
}) {
  const max = Math.max(1, ...data.map((entry) => Math.max(entry.opened, entry.resolved)));
  return (
    <figure className="mt-4">
      <div className="flex items-end gap-2 sm:gap-3" aria-hidden>
        {data.map((entry) => (
          <div key={entry.label} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
            <div className="flex h-36 w-full items-end justify-center gap-1 sm:gap-1.5">
              <div
                className="w-full max-w-[18px] rounded-t-md transition-[height] duration-500 ease-out motion-reduce:transition-none"
                style={{
                  height: `${Math.max(4, (entry.opened / max) * 100)}%`,
                  background: "var(--alm-amber)",
                }}
                title={`${entry.label}: ${entry.opened} opened`}
              />
              <div
                className="w-full max-w-[18px] rounded-t-md transition-[height] duration-500 ease-out motion-reduce:transition-none"
                style={{
                  height: `${Math.max(4, (entry.resolved / max) * 100)}%`,
                  background: "var(--alm-green)",
                }}
                title={`${entry.label}: ${entry.resolved} resolved`}
              />
            </div>
            <span className="text-[11px] text-muted-foreground tabular-nums">{entry.label}</span>
          </div>
        ))}
      </div>
      <figcaption className="sr-only">
        Defects opened and resolved per week:{" "}
        {data
          .map((entry) => `${entry.label}: ${entry.opened} opened, ${entry.resolved} resolved`)
          .join("; ")}
        .
      </figcaption>
    </figure>
  );
}

function PassTrendChart({ points }: { points: number[] }) {
  const width = 320;
  const height = 88;
  const min = 40;
  const max = 80;
  const step = points.length > 1 ? width / (points.length - 1) : width;
  const coords = points.map((value, index) => {
    const x = index * step;
    const y = height - ((value - min) / (max - min)) * (height - 12) - 6;
    return { x, y, value };
  });
  const line = coords
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`)
    .join(" ");
  const area = `${line} L${width},${height} L0,${height} Z`;
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Test pass rate trend: ${points.join("%, ")}%`}
      className="mt-4 h-auto w-full overflow-visible"
    >
      <defs>
        <linearGradient id="pass-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--alm-green)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--alm-green)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#pass-area)" />
      <path
        d={line}
        fill="none"
        stroke="var(--alm-green)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {coords.map((point, index) => (
        <circle
          key={index}
          cx={point.x}
          cy={point.y}
          r={index === coords.length - 1 ? 4.5 : 2.5}
          fill="var(--alm-green)"
          stroke="var(--card)"
          strokeWidth="1.5"
        />
      ))}
    </svg>
  );
}

/** Charts: live counts from the seed plus deterministic trend charts driven by the period picker. */
export function ChartsView() {
  const { items, acceptanceTests } = useApp();
  const [period, setPeriod] = useState<Period>("30");

  const requirements = useMemo(() => items.filter((item) => item.type === "requirement"), [items]);
  const requirementStatus = countByStatus(requirements);
  const coverage = requirementCoverage(items, acceptanceTests);
  const pieData = [
    { label: "Done", value: requirementStatus.done },
    { label: "In review", value: requirementStatus["in-review"] },
    { label: "In progress", value: requirementStatus["in-progress"] },
    { label: "New", value: requirementStatus.new },
  ].filter((entry) => entry.value > 0);

  const testCases = items.filter((item) => item.type === "test-case");
  const passed = testCases.filter((item) => item.result === "passed").length;
  const failed = testCases.filter((item) => item.result === "failed").length;
  const notRun = testCases.filter((item) => item.result === "not-run").length;
  const executed = passed + failed;
  const passRate = executed === 0 ? 0 : Math.round((passed / executed) * 100);

  const priorityCounts = PRIORITIES.map((priority) => ({
    priority,
    count: items.filter((item) => item.priority === priority).length,
  })).sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
  const maxPriority = Math.max(1, ...priorityCounts.map((entry) => entry.count));

  const trend = DEFECT_TREND[period];
  const openedTotal = trend.reduce((sum, entry) => sum + entry.opened, 0);
  const resolvedTotal = trend.reduce((sum, entry) => sum + entry.resolved, 0);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="Overview"
        title="Charts"
        description="How requirements, tests and defects are moving toward the next release. Figures update as items change."
        actions={
          <Select value={period} onValueChange={(value) => value && setPeriod(value as Period)}>
            <SelectTrigger aria-label="Chart period" className="h-9 w-[170px] bg-card">
              <SelectValue>{PERIOD_LABEL[period]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30">{PERIOD_LABEL["30"]}</SelectItem>
              <SelectItem value="90">{PERIOD_LABEL["90"]}</SelectItem>
            </SelectContent>
          </Select>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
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
              <span className="text-muted-foreground tabular-nums">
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
              <Link href="/requirements" className="font-medium text-alm-blue hover:underline">
                Open requirements
              </Link>{" "}
              to close the remaining gaps.
            </p>
          </div>
        </Panel>

        <div className="flex min-w-0 flex-col gap-5">
          <Panel className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Test pass rate</h2>
                <p className="mt-1 text-[12.5px] text-muted-foreground">
                  Executed test cases with a passing result
                </p>
              </div>
              <p className="text-[30px] leading-none font-semibold tracking-[-0.02em] tabular-nums">
                {passRate}%
              </p>
            </div>
            <ProgressBar
              className="mt-3"
              value={passRate}
              tone="var(--alm-green)"
              label="Test pass rate"
            />
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted-foreground">
              <span>
                <span className="font-medium text-foreground tabular-nums">{passed}</span> passed
              </span>
              <span>
                <span className="font-medium text-foreground tabular-nums">{failed}</span> failed
              </span>
              <span>
                <span className="font-medium text-foreground tabular-nums">{notRun}</span> not run
              </span>
            </div>
            <PassTrendChart points={PASS_TREND[period]} />
            <p className="mt-2 text-[11.5px] text-muted-foreground">
              Weekly pass rate over the {PERIOD_LABEL[period].toLowerCase()}.
            </p>
          </Panel>

          <Panel className="p-5">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Items by priority</h2>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              All {items.length} tracked items across the four types
            </p>
            <ul className="mt-4 flex flex-col gap-3">
              {priorityCounts.map(({ priority, count }) => {
                const meta = PRIORITY_META[priority];
                return (
                  <li key={priority} className="flex items-center gap-3">
                    <span className="w-[72px] shrink-0 text-[12.5px] font-medium text-foreground">
                      {meta.label}
                    </span>
                    <span className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
                      <span
                        className="block h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
                        style={{
                          width: `${count === 0 ? 0 : Math.max(4, (count / maxPriority) * 100)}%`,
                          background: meta.tone,
                        }}
                      />
                    </span>
                    <span className="w-6 shrink-0 text-end text-[12.5px] text-muted-foreground tabular-nums">
                      {count}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      </div>

      <Panel className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold tracking-[-0.01em]">
              Defects opened vs resolved
            </h2>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Weekly flow over the {PERIOD_LABEL[period].toLowerCase()} ·{" "}
              <span className="font-medium text-foreground">{openedTotal}</span> opened ·{" "}
              <span className="font-medium text-foreground">{resolvedTotal}</span> resolved
            </p>
          </div>
          <ul className="flex items-center gap-4 text-[12px] text-muted-foreground">
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="size-2.5 rounded-sm bg-alm-amber" />
              Opened
            </li>
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="size-2.5 rounded-sm bg-alm-green" />
              Resolved
            </li>
          </ul>
        </div>
        <DefectTrendChart data={trend} />
      </Panel>
    </div>
  );
}
