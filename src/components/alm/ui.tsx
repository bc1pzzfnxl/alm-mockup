import { ArrowUpRight } from "@keyline-icons/react";
import Link from "next/link";
import type { ComponentType, ReactNode } from "react";

import { cn } from "@/components/panelo-ui/lib/utils";

type Icon = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

export const panel = "rounded-xl border border-border/70 bg-card text-card-foreground shadow-xs";

/** Card-like panel with a subtle border and radius, matching Panelo's surfaces. */
export function Panel({
  children,
  className,
  as: Tag = "section",
}: {
  children: ReactNode;
  className?: string;
  as?: "section" | "div" | "article" | "aside";
}) {
  return <Tag className={cn(panel, className)}>{children}</Tag>;
}

/** KPI card in the ALM colour direction: white card, tinted icon tile, thin tone line on top. */
export function StatCard({
  label,
  value,
  icon: Icon,
  tone,
  href,
  hint,
  progress,
}: {
  label: string;
  value: number | string;
  icon: Icon;
  tone: string;
  href: string;
  hint?: string;
  progress?: { value: number; label: string };
}) {
  return (
    <Link
      href={href}
      className={cn(
        panel,
        "group relative flex flex-col overflow-hidden p-5 transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
      )}
    >
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-[3px]"
        style={{
          background: `linear-gradient(90deg, ${tone}, color-mix(in oklab, ${tone} 45%, transparent))`,
        }}
      />
      <div className="flex items-start justify-between gap-3">
        <span
          className="grid size-9 place-items-center rounded-lg"
          style={{
            backgroundColor: `color-mix(in oklab, ${tone} 12%, transparent)`,
            color: `color-mix(in oklab, ${tone} 72%, var(--foreground))`,
          }}
        >
          <Icon aria-hidden className="size-[18px]" />
        </span>
        <ArrowUpRight
          aria-hidden
          className="size-4 text-muted-foreground/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
        />
      </div>
      <p className="mt-4 text-[12.5px] font-medium text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-[28px] leading-none font-semibold tracking-[-0.02em] tabular-nums">
        {value}
      </p>
      {hint ? <p className="mt-2 text-[12px] leading-4 text-muted-foreground">{hint}</p> : null}
      {progress ? (
        <div className="mt-3">
          <ProgressBar value={progress.value} tone={tone} label={progress.label} />
        </div>
      ) : null}
    </Link>
  );
}

/** Accessible progress bar driven by a tone variable. */
export function ProgressBar({
  value,
  tone = "var(--primary)",
  label,
  className,
}: {
  value: number;
  tone?: string;
  label: string;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}
    >
      <span
        className="block h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none"
        style={{ width: `${clamped}%`, background: tone }}
      />
    </div>
  );
}

/** Friendly empty state: icon tile, short explanation, one clear action. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: Icon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/60 px-6 py-12 text-center",
        className,
      )}
    >
      <span className="grid size-11 place-items-center rounded-xl bg-muted text-muted-foreground">
        <Icon aria-hidden className="size-5" />
      </span>
      <h2 className="mt-3 text-[15px] font-semibold tracking-[-0.01em]">{title}</h2>
      <p className="mt-1 max-w-sm text-[13px] leading-5 text-muted-foreground">{description}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

/** Small uppercase label used to separate groups inside a card. */
export function CardLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase",
        className,
      )}
    >
      {children}
    </p>
  );
}
