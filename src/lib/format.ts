import { DEMO_NOW } from "@/data/workspace";

/** All dates are formatted in UTC with a fixed locale, so server and browser output match. */
const LOCALE = "en-GB";

const dateTime = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});

const dateOnly = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const dayMonth = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** "26 Dec 2026, 17:44" */
export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso)).replace(",", ",");
}

/** "26 Dec 2026" */
export function formatDate(iso: string): string {
  return dateOnly.format(new Date(iso));
}

/** "26 Dec" */
export function formatDayMonth(iso: string): string {
  return dayMonth.format(new Date(iso));
}

/** Deterministic relative time against the mockup's fixed "now". */
export function formatRelative(iso: string, now: string = DEMO_NOW): string {
  const diff = new Date(now).getTime() - new Date(iso).getTime();
  if (diff <= 0) return "Just now";
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return formatDate(iso);
}

/** Range label for a sprint or release: "14 Dec 2026 – 31 Dec 2026". */
export function formatRange(startIso: string, endIso: string): string {
  return `${formatDate(startIso)} – ${formatDate(endIso)}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** Whole days between two ISO dates (b = later). */
export function daysBetween(startIso: string, endIso: string): number {
  return Math.round(
    (new Date(endIso).getTime() - new Date(startIso).getTime()) / (24 * 60 * 60 * 1000),
  );
}
