import type {
  AcceptanceTest,
  Item,
  ItemStatus,
  ItemType,
  Priority,
  Revision,
  SignOff,
  Sprint,
} from "@/data/types";

export const ITEM_TYPES: ItemType[] = ["requirement", "task", "defect", "test-case"];

export const ITEM_STATUSES: ItemStatus[] = ["new", "in-progress", "in-review", "done"];

export const PRIORITIES: Priority[] = ["low", "medium", "high", "critical"];

export const TYPE_HREFS: Record<ItemType, string> = {
  requirement: "/requirements",
  task: "/tasks",
  defect: "/defects",
  "test-case": "/test-cases",
};

export function parseItemType(value: string | null | undefined): ItemType | null {
  return ITEM_TYPES.includes(value as ItemType) ? (value as ItemType) : null;
}

export const PRIORITY_RANK: Record<Priority, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export const STATUS_RANK: Record<ItemStatus, number> = {
  "in-progress": 0,
  "in-review": 1,
  new: 2,
  done: 3,
};

/** Next free key for the project, e.g. TA-45 after TA-44. */
export function nextItemKey(items: Item[], prefix = "TA"): string {
  const max = items.reduce((highest, item) => {
    const n = Number.parseInt(item.key.replace(`${prefix}-`, ""), 10);
    return Number.isFinite(n) && n > highest ? n : highest;
  }, 0);
  return `${prefix}-${max + 1}`;
}

export function countByType(items: Item[]): Record<ItemType, number> {
  const counts: Record<ItemType, number> = {
    requirement: 0,
    task: 0,
    defect: 0,
    "test-case": 0,
  };
  for (const item of items) counts[item.type] += 1;
  return counts;
}

export function countByStatus(items: Item[]): Record<ItemStatus, number> {
  const counts: Record<ItemStatus, number> = {
    new: 0,
    "in-progress": 0,
    "in-review": 0,
    done: 0,
  };
  for (const item of items) counts[item.status] += 1;
  return counts;
}

export function sprintItems(items: Item[], sprintId: string): Item[] {
  return items.filter((item) => item.sprintId === sprintId);
}

export type Progress = { total: number; done: number; percent: number };

export function progressOf(items: Item[]): Progress {
  const total = items.length;
  const done = items.filter((item) => item.status === "done").length;
  return { total, done, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export function statusProgress(items: Item[], sprintId: string): Progress {
  return progressOf(sprintItems(items, sprintId));
}

/**
 * Requirement coverage for the current seed: a requirement is covered when a
 * passed acceptance test points at it. Returns the covered and uncovered items.
 */
export function requirementCoverage(
  items: Item[],
  acceptanceTests: AcceptanceTest[],
): { covered: Item[]; uncovered: Item[] } {
  const requirements = items.filter((item) => item.type === "requirement");
  const passedFor = new Set(
    acceptanceTests.filter((test) => test.status === "passed").map((test) => test.requirementKey),
  );
  return {
    covered: requirements.filter((item) => passedFor.has(item.key)),
    uncovered: requirements.filter((item) => !passedFor.has(item.key)),
  };
}

/** Sign-offs still waiting for a decision. */
export function pendingSignOffs(signOffs: SignOff[]): SignOff[] {
  return signOffs.filter((signOff) => signOff.status === "pending");
}

/**
 * Full revision history of an item, newest first. Seed items may only carry
 * their latest revisions, so missing older revisions are derived from the item.
 */
export function revisionHistory(item: Item, revisions: Revision[]): Revision[] {
  const known = revisions.filter((revision) => revision.itemKey === item.key);
  const byNumber = new Map<number, Revision>(
    known.map((revision) => [revision.revision, revision]),
  );

  if (!byNumber.has(1)) {
    byNumber.set(1, {
      id: `rev-${item.key}-1`,
      itemKey: item.key,
      revision: 1,
      authorId: item.reporterId,
      at: item.createdAt,
      reason: "Initial revision",
      summary: "Item created",
    });
  }
  for (let n = 2; n < item.revision; n += 1) {
    if (!byNumber.has(n)) {
      byNumber.set(n, {
        id: `rev-${item.key}-${n}`,
        itemKey: item.key,
        revision: n,
        authorId: item.assigneeId,
        at: item.updatedAt,
        reason: item.reason,
        summary: "Item updated",
      });
    }
  }

  return [...byNumber.values()].sort((a, b) => b.revision - a.revision);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-GB").format(value);
}

/** Find the active sprint of the seed, or the first one. */
export function activeSprint(sprints: Sprint[]): Sprint | undefined {
  return sprints.find((sprint) => sprint.status === "active") ?? sprints[0];
}
