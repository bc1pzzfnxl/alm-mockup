import {
  ArrowRight,
  Bug,
  Delete,
  Download,
  FileText,
  FlaskConical,
  ListTodo,
  MessageSquare,
  PenLine,
  Plus,
  Rocket,
  ShieldCheck,
  type IconProps,
} from "@keyline-icons/react";
import type { ComponentType, ReactNode } from "react";

import { cn } from "@/components/panelo-ui/lib/utils";
import type { ActivityKind, ItemStatus, ItemType, Priority, TestResult } from "@/data/types";

type Icon = ComponentType<IconProps>;

/**
 * Tone variables are CSS custom properties (`var(--alm-blue)`), so pills follow
 * the ALM palette in both light and dark themes without a single hard-coded hex.
 */
export const ITEM_TYPE_META: Record<
  ItemType,
  { label: string; plural: string; icon: Icon; tone: string }
> = {
  requirement: {
    label: "Requirement",
    plural: "Requirements",
    icon: FileText,
    tone: "var(--alm-blue)",
  },
  task: { label: "Task", plural: "Tasks", icon: ListTodo, tone: "var(--alm-teal)" },
  defect: { label: "Defect", plural: "Defects", icon: Bug, tone: "var(--alm-amber)" },
  "test-case": {
    label: "Test case",
    plural: "Test cases",
    icon: FlaskConical,
    tone: "var(--alm-green)",
  },
};

export const STATUS_META: Record<ItemStatus, { label: string; tone: string }> = {
  new: { label: "New", tone: "var(--muted-foreground)" },
  "in-progress": { label: "In progress", tone: "var(--alm-blue)" },
  "in-review": { label: "In review", tone: "var(--alm-amber)" },
  done: { label: "Done", tone: "var(--alm-green)" },
};

export const PRIORITY_META: Record<Priority, { label: string; tone: string }> = {
  critical: { label: "Critical", tone: "var(--destructive)" },
  high: { label: "High", tone: "var(--alm-amber)" },
  medium: { label: "Medium", tone: "var(--alm-blue)" },
  low: { label: "Low", tone: "var(--muted-foreground)" },
};

export const RESULT_META: Record<TestResult, { label: string; tone: string }> = {
  passed: { label: "Passed", tone: "var(--alm-green)" },
  failed: { label: "Failed", tone: "var(--destructive)" },
  "not-run": { label: "Not run", tone: "var(--muted-foreground)" },
};

export const ACTIVITY_KIND_META: Record<ActivityKind, { label: string; tone: string; icon: Icon }> =
  {
    created: { label: "Created", tone: "var(--alm-green)", icon: Plus },
    updated: { label: "Updated", tone: "var(--alm-blue)", icon: PenLine },
    deleted: { label: "Deleted", tone: "var(--destructive)", icon: Delete },
    downloaded: { label: "Downloaded", tone: "var(--alm-teal)", icon: Download },
    moved: { label: "Moved", tone: "var(--alm-blue)", icon: ArrowRight },
    "signed-off": { label: "Signed off", tone: "var(--alm-amber)", icon: ShieldCheck },
    commented: { label: "Commented", tone: "var(--alm-teal)", icon: MessageSquare },
    released: { label: "Released", tone: "var(--alm-green)", icon: Rocket },
  };

/** A tinted pill driven by a tone variable. */
export function TonePill({
  tone,
  children,
  dot = false,
  className,
}: {
  tone: string;
  children: ReactNode;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 max-w-full items-center gap-1.5 rounded-full border px-2 text-[11.5px] font-medium whitespace-nowrap",
        className,
      )}
      style={{
        backgroundColor: `color-mix(in oklab, ${tone} 11%, transparent)`,
        borderColor: `color-mix(in oklab, ${tone} 26%, transparent)`,
        color: `color-mix(in oklab, ${tone} 70%, var(--foreground))`,
      }}
    >
      {dot ? (
        <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ background: tone }} />
      ) : null}
      {children}
    </span>
  );
}

/** Quiet neutral tile that leads a row or card; colour stays on the pills and in the charts. */
export function IconTile({
  icon: Icon,
  className,
  iconClassName,
}: {
  icon: Icon;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-lg bg-foreground/[0.045] text-muted-foreground ring-1 ring-border/60 ring-inset",
        className,
      )}
    >
      <Icon className={cn("size-4", iconClassName)} />
    </span>
  );
}

export function TypePill({ type, className }: { type: ItemType; className?: string }) {
  const meta = ITEM_TYPE_META[type];
  const Icon = meta.icon;
  return (
    <TonePill tone={meta.tone} className={className}>
      <Icon aria-hidden className="size-3.5 shrink-0" />
      {meta.label}
    </TonePill>
  );
}

export function StatusPill({
  status,
  className,
  dot = true,
}: {
  status: ItemStatus;
  className?: string;
  dot?: boolean;
}) {
  const meta = STATUS_META[status];
  return (
    <TonePill tone={meta.tone} dot={dot} className={className}>
      {meta.label}
    </TonePill>
  );
}

export function PriorityPill({ priority, className }: { priority: Priority; className?: string }) {
  const meta = PRIORITY_META[priority];
  return (
    <TonePill tone={meta.tone} dot className={className}>
      {meta.label}
    </TonePill>
  );
}

export function ResultPill({ result, className }: { result: TestResult; className?: string }) {
  const meta = RESULT_META[result];
  return (
    <TonePill tone={meta.tone} dot className={className}>
      {meta.label}
    </TonePill>
  );
}
