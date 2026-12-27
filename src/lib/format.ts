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

/** "26 Dec 2026, 17:44" */
export function formatDateTime(iso: string): string {
  return dateTime.format(new Date(iso)).replace(",", ",");
}

/** "26 Dec 2026" */
export function formatDate(iso: string): string {
  return dateOnly.format(new Date(iso));
}

/** Range label for a sprint or release: "14 Dec 2026 – 31 Dec 2026". */
export function formatRange(startIso: string, endIso: string): string {
  return `${formatDate(startIso)} – ${formatDate(endIso)}`;
}

/** Whole days between two ISO dates (b = later). */
export function daysBetween(startIso: string, endIso: string): number {
  return Math.round(
    (new Date(endIso).getTime() - new Date(startIso).getTime()) / (24 * 60 * 60 * 1000),
  );
}

/** "1 item", "2 items", "1 person", "2 people". */
export function pluralize(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : pluralForm}`;
}
