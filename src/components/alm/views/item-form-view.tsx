"use client";

import { BookOpen, Clock, Delete, History, Save } from "@keyline-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/panelo-ui/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/panelo-ui/ui/dialog";
import { Input } from "@/components/panelo-ui/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/panelo-ui/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/components/panelo-ui/lib/utils";
import { useApp } from "@/components/alm/app-provider";
import {
  ITEM_TYPE_META,
  PriorityPill,
  StatusPill,
  TonePill,
  TypePill,
} from "@/components/alm/item-meta";
import { PageHeader } from "@/components/alm/page-header";
import { PersonAvatar } from "@/components/alm/person-avatar";
import { CardLabel, EmptyState, Panel } from "@/components/alm/ui";
import { DEMO_NOW, personById } from "@/data";
import type { ItemDraft, ItemStatus, ItemType, Priority } from "@/data/types";
import { formatDateTime } from "@/lib/format";
import {
  ITEM_STATUSES,
  ITEM_TYPES,
  PRIORITIES,
  TYPE_HREFS,
  nextItemKey,
  revisionHistory,
} from "@/lib/items";

const NONE = "none";

function draftFromItem(item: {
  type: ItemType;
  title: string;
  content: string;
  reason: string;
  status: ItemStatus;
  priority: Priority;
  assigneeId: string;
  sprintId: string | null;
  releaseId: string | null;
}): ItemDraft {
  return {
    type: item.type,
    title: item.title,
    content: item.content,
    reason: item.reason,
    status: item.status,
    priority: item.priority,
    assigneeId: item.assigneeId,
    sprintId: item.sprintId,
    releaseId: item.releaseId,
  };
}

/**
 * Create / edit item form, rebuilt from the reference create-item capture.
 * The same component powers /items/new and /items/[key].
 */
export function ItemFormView({
  itemKey,
  initialType,
}: {
  itemKey?: string;
  initialType?: ItemType | null;
}) {
  const {
    items,
    revisions,
    people,
    sprints,
    releases,
    workspace,
    project,
    currentUser,
    createItem,
    updateItem,
    deleteItem,
  } = useApp();
  const router = useRouter();

  const existing = itemKey ? items.find((item) => item.key === itemKey) : undefined;

  const [draft, setDraft] = useState<ItemDraft>(() =>
    existing
      ? draftFromItem(existing)
      : {
          type: initialType ?? "task",
          title: "",
          content: "",
          reason: "",
          status: "new",
          priority: "medium",
          assigneeId: currentUser.id,
          sprintId: null,
          releaseId: null,
        },
  );
  const [errors, setErrors] = useState<{ title?: string; reason?: string }>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  const meta = ITEM_TYPE_META[draft.type];
  const savedType = existing?.type ?? draft.type;
  const history = useMemo(
    () => (existing ? revisionHistory(existing, revisions) : []),
    [existing, revisions],
  );

  const set = <K extends keyof ItemDraft>(key: K, value: ItemDraft[K]) => {
    setDraft((previous) => ({ ...previous, [key]: value }));
  };

  if (itemKey && !existing) {
    return (
      <div className="flex flex-col gap-5">
        <PageHeader
          crumbs={[
            { label: workspace.name },
            { label: project.name, href: "/" },
            { label: "Items" },
          ]}
          title="Item not found"
          description={`No item with the key ${itemKey} exists in this project.`}
        />
        <EmptyState
          icon={BookOpen}
          title="This item is not in the project"
          description="It may have been removed, or the key in the address is wrong."
          action={
            <Button asChild>
              <Link href="/backlog">Back to the backlog</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const keyPreview = existing?.key ?? nextItemKey(items, project.key);
  const previewDate = formatDateTime(DEMO_NOW);
  const reasonPreview = draft.reason.trim() || "Waiting for a reason for the change…";

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { title?: string; reason?: string } = {};
    if (draft.title.trim().length < 3) {
      nextErrors.title = "Enter a title of at least 3 characters.";
    }
    if (draft.reason.trim().length < 3) {
      nextErrors.reason = "Explain why this item is being created or changed.";
    }
    setErrors(nextErrors);
    if (nextErrors.title) {
      document.getElementById("item-title")?.focus();
      return;
    }
    if (nextErrors.reason) {
      document.getElementById("item-reason")?.focus();
      return;
    }

    if (existing) {
      const updated = updateItem(existing.key, draft, draft.reason);
      if (updated) {
        toast.success(`${updated.key} updated`, {
          description: `Revision ${updated.revision} saved with your reason for the change.`,
        });
      }
      return;
    }

    const created = createItem(draft);
    toast.success(`${created.key} created`, {
      description: "First revision saved. Opening the item…",
    });
    router.push(`/items/${encodeURIComponent(created.key)}`);
  };

  const remove = () => {
    if (!existing) return;
    const key = existing.key;
    setConfirmDelete(false);
    deleteItem(key);
    toast.success(`${key} deleted`, {
      description: "The item and its revisions were removed from the project.",
    });
    router.push(TYPE_HREFS[savedType]);
  };

  const sprintLabel = (value: string) =>
    value === NONE ? "Backlog" : (sprints.find((sprint) => sprint.id === value)?.name ?? "Backlog");
  const releaseLabel = (value: string) =>
    value === NONE
      ? "No release"
      : (() => {
          const release = releases.find((entry) => entry.id === value);
          return release ? `${release.version} · ${release.name}` : "No release";
        })();

  return (
    <div className="flex flex-col gap-5">
      {existing ? (
        <PageHeader
          crumbs={[
            { label: workspace.name },
            { label: project.name, href: "/" },
            { label: ITEM_TYPE_META[existing.type].plural, href: TYPE_HREFS[existing.type] },
            { label: existing.key },
          ]}
          title={existing.title}
          badge={<TypePill type={draft.type} />}
          description={
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-mono text-[12.5px] text-foreground/80">{existing.key}</span>
              <span>Revision {existing.revision}</span>
              <span aria-hidden>·</span>
              <span>Last updated {formatDateTime(existing.updatedAt)}</span>
              <span aria-hidden>·</span>
              <span>Reported by {personById(people, existing.reporterId).name}</span>
            </span>
          }
        />
      ) : (
        <PageHeader
          back={{ label: "Backlog and sprints", href: "/backlog" }}
          title="Create an item"
          badge={<TypePill type={draft.type} />}
          description={`Add a tracked item to ${project.name}. Every save keeps its author, date and reason for the change.`}
        />
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Form */}
        <Panel className="p-5 sm:p-6">
          <form onSubmit={submit} noValidate className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="item-key">Key</Label>
                <Input
                  id="item-key"
                  value={keyPreview}
                  readOnly
                  aria-describedby="item-key-hint"
                  className="bg-muted/50 font-mono text-base tracking-wide md:text-[13px]"
                />
                <p id="item-key-hint" className="text-[12px] leading-4 text-muted-foreground">
                  {existing
                    ? "Unique in this project. The key never changes."
                    : "Generated when you save. Unique in this project."}
                </p>
              </div>

              <fieldset className="@container flex flex-col gap-1.5">
                <legend className="text-[13px] leading-none font-medium select-none">
                  Item type
                </legend>
                <div className="grid grid-cols-2 gap-2 @[33rem]:grid-cols-4">
                  {ITEM_TYPES.map((type) => {
                    const typeMeta = ITEM_TYPE_META[type];
                    const TypeIcon = typeMeta.icon;
                    const checked = draft.type === type;
                    return (
                      <label
                        key={type}
                        className={cn(
                          "flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-[12.5px] font-medium transition-colors outline-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-1 has-[:focus-visible]:ring-offset-card",
                          checked
                            ? "border-primary/60 bg-primary/8 text-foreground"
                            : "border-border bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                        )}
                      >
                        <input
                          type="radio"
                          name="item-type"
                          value={type}
                          checked={checked}
                          onChange={() => set("type", type)}
                          className="sr-only"
                        />
                        <TypeIcon
                          aria-hidden
                          className="size-4 shrink-0"
                          style={{ color: typeMeta.tone }}
                        />
                        <span className="truncate">{typeMeta.label}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="item-title">
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="item-title"
                value={draft.title}
                onChange={(event) => set("title", event.target.value)}
                placeholder="e.g. Add revision history to item details"
                aria-required="true"
                aria-invalid={errors.title ? true : undefined}
                aria-describedby={errors.title ? "item-title-error" : undefined}
              />
              {errors.title ? (
                <p id="item-title-error" className="text-[12px] text-destructive">
                  {errors.title}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="item-content">Content</Label>
              <Textarea
                id="item-content"
                value={draft.content}
                onChange={(event) => set("content", event.target.value)}
                placeholder="e.g. Show every revision with its author, date and reason, newest first."
                rows={5}
              />
              <p className="text-[12px] leading-4 text-muted-foreground">
                Stored with the revision so anyone opening the item understands the context.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="item-priority">Priority</Label>
                <Select
                  value={draft.priority}
                  onValueChange={(value) => value && set("priority", value as Priority)}
                >
                  <SelectTrigger id="item-priority">
                    <SelectValue>
                      <PriorityPill priority={draft.priority} />
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map((priority) => (
                      <SelectItem key={priority} value={priority}>
                        <PriorityPill priority={priority} />
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="item-status">Status</Label>
                <Select
                  value={draft.status}
                  onValueChange={(value) => value && set("status", value as ItemStatus)}
                >
                  <SelectTrigger id="item-status">
                    <SelectValue>
                      <StatusPill status={draft.status} />
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {ITEM_STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>
                        <StatusPill status={status} />
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="item-assignee">Assignee</Label>
                <Select
                  value={draft.assigneeId}
                  onValueChange={(value) => value && set("assigneeId", value)}
                >
                  <SelectTrigger id="item-assignee">
                    <SelectValue>
                      <span className="flex items-center gap-2">
                        <PersonAvatar seed={personById(people, draft.assigneeId).email} size={20} />
                        {personById(people, draft.assigneeId).name}
                      </span>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {people.map((person) => (
                      <SelectItem key={person.id} value={person.id}>
                        <PersonAvatar seed={person.email} size={20} />
                        {person.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="item-sprint">Sprint</Label>
                <Select
                  value={draft.sprintId ?? NONE}
                  onValueChange={(value) => value && set("sprintId", value === NONE ? null : value)}
                >
                  <SelectTrigger id="item-sprint">
                    <SelectValue>{sprintLabel(draft.sprintId ?? NONE)}</SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>Backlog</SelectItem>
                    {sprints.map((sprint) => (
                      <SelectItem key={sprint.id} value={sprint.id}>
                        {sprint.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="item-release">Release</Label>
              <Select
                value={draft.releaseId ?? NONE}
                onValueChange={(value) => value && set("releaseId", value === NONE ? null : value)}
              >
                <SelectTrigger id="item-release" className="sm:max-w-[320px]">
                  <SelectValue>{releaseLabel(draft.releaseId ?? NONE)}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>No release</SelectItem>
                  {releases.map((release) => (
                    <SelectItem key={release.id} value={release.id}>
                      {release.version} · {release.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5 border-t border-border/70 pt-5">
              <Label htmlFor="item-reason">
                Reason for the change <span className="text-destructive">*</span>
              </Label>
              <Input
                id="item-reason"
                value={draft.reason}
                onChange={(event) => set("reason", event.target.value)}
                placeholder="e.g. Clarify scope after the sprint review"
                aria-required="true"
                aria-invalid={errors.reason ? true : undefined}
                aria-describedby={errors.reason ? "item-reason-error" : "item-reason-hint"}
              />
              {errors.reason ? (
                <p id="item-reason-error" className="text-[12px] text-destructive">
                  {errors.reason}
                </p>
              ) : (
                <p id="item-reason-hint" className="text-[12px] leading-4 text-muted-foreground">
                  Stored with the new revision next to your name and the date.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-5">
              <Button type="submit">
                <Save aria-hidden />
                {existing ? "Save changes" : "Save"}
              </Button>
              <Button asChild variant="outline" type="button">
                <Link href={existing ? `/items/${encodeURIComponent(existing.key)}` : "/backlog"}>
                  Cancel
                </Link>
              </Button>
              {existing ? (
                <span className="ms-auto text-[12px] text-muted-foreground">
                  Saving creates revision {existing.revision + 1}
                </span>
              ) : null}
            </div>
          </form>
        </Panel>

        {/* Aside */}
        <aside className="flex flex-col gap-5 lg:sticky lg:top-6 lg:self-start">
          {existing ? (
            <Panel className="p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
                  <History aria-hidden className="size-4 text-muted-foreground" />
                  Revision history
                </h2>
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11.5px] font-medium text-muted-foreground">
                  {history.length}
                </span>
              </div>
              <ol className="mt-4 flex max-h-[420px] flex-col gap-0 overflow-y-auto pe-1">
                {history.map((revision, index) => {
                  const author = personById(people, revision.authorId);
                  const current = revision.revision === existing.revision;
                  return (
                    <li key={revision.id} className="relative flex gap-3 pb-4 last:pb-0">
                      <div className="flex flex-col items-center">
                        <span
                          className={cn(
                            "grid size-7 shrink-0 place-items-center rounded-full font-mono text-[11px] font-semibold",
                            current
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground",
                          )}
                        >
                          v{revision.revision}
                        </span>
                        {index < history.length - 1 ? (
                          <span aria-hidden className="mt-1 w-px flex-1 bg-border" />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1 pb-1">
                        <p className="flex flex-wrap items-center gap-1.5 text-[13px] font-medium">
                          {revision.summary}
                          {current ? (
                            <span className="rounded-full bg-accent px-1.5 text-[10.5px] font-medium text-accent-foreground">
                              Current
                            </span>
                          ) : null}
                        </p>
                        <p className="mt-1 text-[12.5px] leading-4 text-muted-foreground">
                          “{revision.reason}”
                        </p>
                        <p className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                          <PersonAvatar seed={author.email} size={16} />
                          {author.name} · {formatDateTime(revision.at)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </Panel>
          ) : (
            <Panel className="p-5">
              <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
                <BookOpen aria-hidden className="size-4 text-muted-foreground" />
                First revision
              </h2>
              <p className="mt-2 text-[13px] leading-5 text-muted-foreground">
                The key is unique in this project. The author, the date and the reason will go with
                every version.
              </p>
              <div className="mt-4 rounded-lg border border-border/70 bg-muted/40 p-3.5">
                <div className="flex items-center gap-2.5">
                  <PersonAvatar seed={currentUser.email} size={30} />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium">{currentUser.name}</p>
                    <p className="truncate text-[11.5px] text-muted-foreground">
                      {currentUser.email}
                    </p>
                  </div>
                  <TonePill tone="var(--alm-blue)" className="ms-auto">
                    v1
                  </TonePill>
                </div>
                <dl className="mt-3 flex flex-col gap-2 text-[12.5px]">
                  <div className="flex items-start justify-between gap-3">
                    <dt className="text-muted-foreground">Date</dt>
                    <dd className="text-end font-medium tabular-nums">{previewDate}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-3">
                    <dt className="shrink-0 text-muted-foreground">Summary</dt>
                    <dd className="text-end font-medium">Item created</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Reason</dt>
                    <dd
                      className={cn(
                        "mt-1 leading-4 break-words",
                        draft.reason.trim() ? "text-foreground" : "text-muted-foreground italic",
                      )}
                    >
                      {reasonPreview}
                    </dd>
                  </div>
                </dl>
              </div>
            </Panel>
          )}

          {existing ? (
            <Panel className="p-5">
              <CardLabel>Danger zone</CardLabel>
              <p className="mt-2 text-[12.5px] leading-4 text-muted-foreground">
                Deleting removes {existing.key} and its revision history from the project. This
                cannot be undone.
              </p>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="mt-3"
                onClick={() => setConfirmDelete(true)}
              >
                <Delete aria-hidden />
                Delete item
              </Button>
            </Panel>
          ) : (
            <Panel className="p-5">
              <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
                <Clock aria-hidden className="size-4 text-muted-foreground" />
                What happens on save
              </h2>
              <ul className="mt-3 flex list-disc flex-col gap-2 ps-4 text-[12.5px] leading-4 text-muted-foreground marker:text-muted-foreground/60">
                <li>A first revision is recorded with your name, the date and your reason.</li>
                <li>
                  The item joins the {meta.plural.toLowerCase()} list, the board and the backlog.
                </li>
                <li>The activity log records the creation.</li>
              </ul>
            </Panel>
          )}
        </aside>
      </div>

      {/* Delete confirmation */}
      {existing ? (
        <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Delete {existing.key}?</DialogTitle>
              <DialogDescription>
                “{existing.title}” and its {existing.revision} revision
                {existing.revision === 1 ? "" : "s"} will be removed from {project.name}. This
                cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setConfirmDelete(false)}>
                Cancel
              </Button>
              <Button type="button" variant="destructive" onClick={remove}>
                <Delete aria-hidden />
                Delete item
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}
