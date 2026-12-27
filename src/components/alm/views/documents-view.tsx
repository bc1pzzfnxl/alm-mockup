"use client";

import { Download, FileText, Plus } from "@keyline-icons/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { RecordsTable, type Column, type View } from "@/components/panelo-ui/blocks/tables/two";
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/panelo-ui/ui/sheet";
import { Label } from "@/components/ui/label";
import { useApp } from "@/components/alm/app-provider";
import { TonePill } from "@/components/alm/item-meta";
import { PageHeader } from "@/components/alm/page-header";
import { PersonAvatar } from "@/components/alm/person-avatar";
import { cn } from "@/components/panelo-ui/lib/utils";
import { personById } from "@/data";
import type { DocumentRecord } from "@/data/types";
import { formatDate, formatDateTime } from "@/lib/format";

type DocumentRow = DocumentRecord;

const DOCUMENT_KINDS: DocumentRecord["kind"][] = ["Markdown", "PDF", "DOCX", "XLSX"];

const DOCUMENT_SECTIONS = [
  "Specification",
  "Requirements",
  "Notes",
  "Baselines",
  "Impact",
  "Sign-offs",
  "Quality",
  "Releases",
];

const DOCUMENT_TONE = "var(--alm-blue)";

function KindTile({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("grid size-7 shrink-0 place-items-center rounded-lg", className)}
      style={{
        backgroundColor: `color-mix(in oklab, ${DOCUMENT_TONE} 12%, transparent)`,
        color: `color-mix(in oklab, ${DOCUMENT_TONE} 72%, var(--foreground))`,
      }}
    >
      <FileText className="size-3.5" />
    </span>
  );
}

/** Dialog that records a new document in the in-memory store; it starts at revision v1. */
function NewDocumentDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open ? <NewDocumentForm onClose={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function NewDocumentForm({ onClose }: { onClose: () => void }) {
  const { addDocument } = useApp();
  const [name, setName] = useState("");
  const [kind, setKind] = useState<DocumentRecord["kind"]>("Markdown");
  const [section, setSection] = useState("Requirements");
  const [error, setError] = useState<string | null>(null);

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name.trim().length < 3) {
      setError("Enter a document name of at least 3 characters.");
      document.getElementById("document-name")?.focus();
      return;
    }
    const created = addDocument({ name, kind, section });
    toast.success(`${created.name} created`);
    onClose();
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>New document</DialogTitle>
        <DialogDescription>
          Attach a document to Mistral. It is saved as revision v1 under your name.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="document-name">
            Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="document-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (error) setError(null);
            }}
            placeholder="Impact analysis — Release 1.4"
            aria-required="true"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "document-name-error" : undefined}
          />
          {error ? (
            <p id="document-name-error" className="text-[12px] text-destructive">
              {error}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="document-kind">Kind</Label>
            <Select
              value={kind}
              onValueChange={(value) => value && setKind(value as DocumentRecord["kind"])}
            >
              <SelectTrigger id="document-kind">
                <SelectValue>{kind}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {DOCUMENT_KINDS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="document-section">Section</Label>
            <Select value={section} onValueChange={(value) => value && setSection(value)}>
              <SelectTrigger id="document-section">
                <SelectValue>{section}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {DOCUMENT_SECTIONS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Create document</Button>
        </DialogFooter>
      </form>
    </>
  );
}

/** Documents: filterable register of attached files with a detail sheet, download log and creation dialog. */
export function DocumentsView() {
  const { documents, people, logDocumentDownload } = useApp();
  const [creating, setCreating] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const rows = useMemo<DocumentRow[]>(
    () => documents.map((document) => ({ ...document })),
    [documents],
  );

  const sections = useMemo(() => {
    const present = new Set(documents.map((document) => document.section));
    return DOCUMENT_SECTIONS.filter((section) => present.has(section));
  }, [documents]);

  const columns = useMemo<Column<DocumentRow>[]>(() => {
    const authorName = (row: DocumentRow) => personById(people, row.authorId).name;

    return [
      {
        id: "name",
        header: "Name",
        width: 280,
        cell: (row) => (
          <div className="flex min-w-0 items-center gap-2.5">
            <KindTile />
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setSelectedId(row.id);
              }}
              className="-my-1 flex min-w-0 cursor-pointer flex-col rounded-sm py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="text-[13px] leading-4 font-medium break-words text-foreground transition-colors hover:text-alm-blue">
                {row.name}
              </span>
              <span className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
                Revision {row.revision}
              </span>
            </button>
          </div>
        ),
        sortValue: (row) => row.name,
        text: (row) => `${row.name} ${row.revision}`,
      },
      {
        id: "kind",
        header: "Kind",
        width: 110,
        cell: (row) => <TonePill tone="var(--muted-foreground)">{row.kind}</TonePill>,
        sortValue: (row) => row.kind,
        filter: {
          options: DOCUMENT_KINDS.map((kind) => ({ id: kind, label: kind })),
          value: (row) => row.kind,
        },
        text: (row) => row.kind,
      },
      {
        id: "section",
        header: "Section",
        width: 140,
        cell: (row) => (
          <span title={row.section} className="truncate text-[13px] text-foreground">
            {row.section}
          </span>
        ),
        sortValue: (row) => row.section,
        filter: {
          options: sections.map((section) => ({ id: section, label: section })),
          value: (row) => row.section,
        },
        text: (row) => row.section,
      },
      {
        id: "author",
        header: "Author",
        width: 156,
        cell: (row) => {
          const author = personById(people, row.authorId);
          return (
            <span className="flex min-w-0 items-center gap-2">
              <PersonAvatar seed={author.email} size={22} />
              <span title={author.name} className="truncate text-[13px] text-foreground">
                {author.name}
              </span>
            </span>
          );
        },
        sortValue: authorName,
        filter: {
          options: people.map((person) => ({ id: person.id, label: person.name })),
          value: (row) => row.authorId,
        },
        text: authorName,
      },
      {
        id: "updated",
        header: "Updated",
        width: 110,
        align: "end",
        cell: (row) => (
          <span className="text-[12.5px] whitespace-nowrap text-muted-foreground tabular-nums">
            {formatDate(row.updatedAt)}
          </span>
        ),
        sortValue: (row) => row.updatedAt,
        text: (row) => formatDate(row.updatedAt),
      },
    ];
  }, [people, sections]);

  const views = useMemo<View[]>(() => {
    const newestFirst: View["sort"] = { column: "updated", dir: "desc" };
    const list: View[] = [
      { id: "all", label: "All documents", sort: newestFirst },
      { id: "markdown", label: "Markdown", filters: { kind: ["Markdown"] }, sort: newestFirst },
      { id: "pdf", label: "PDF", filters: { kind: ["PDF"] }, sort: newestFirst },
      {
        id: "baselines",
        label: "Baselines",
        filters: { section: ["Baselines"] },
        sort: newestFirst,
      },
    ];
    return list;
  }, []);

  const selected = selectedId
    ? documents.find((document) => document.id === selectedId)
    : undefined;
  const selectedAuthor = selected ? personById(people, selected.authorId) : undefined;

  const download = (document: DocumentRecord) => {
    logDocumentDownload(document);
    toast.success(`${document.name} downloaded`);
  };

  return (
    <>
      <div className="flex flex-col gap-5">
        <PageHeader
          eyebrow="Overview"
          title="Documents"
          description="Specifications, plans, baselines and records attached to Mistral."
          actions={
            <Button type="button" onClick={() => setCreating(true)}>
              <Plus aria-hidden />
              New document
            </Button>
          }
        />

        <div className="h-[calc(100svh-120px)] min-h-[560px] overflow-hidden rounded-xl border border-border/70 bg-card text-card-foreground shadow-xs">
          <RecordsTable<DocumentRow>
            headingLevel="h2"
            title="All documents"
            description="Specifications, plans, baselines and records attached to Mistral. Open a row to view details or download a copy."
            rows={rows}
            columns={columns}
            views={views}
            defaultView="all"
            exportName="documents"
            pageSize={10}
            onRowClick={(row) => setSelectedId(row.id)}
          />
        </div>
      </div>

      <Sheet
        open={Boolean(selected)}
        onOpenChange={(open) => (open ? undefined : setSelectedId(null))}
        side="right"
      >
        <SheetContent className="w-[420px] max-w-[92vw] overflow-y-auto bg-card p-0">
          {selected && selectedAuthor ? (
            <>
              <SheetHeader className="border-b border-border/70 px-5 py-4">
                <div className="flex items-center gap-2">
                  <KindTile />
                  <span className="text-[12px] font-medium text-muted-foreground">
                    {selected.kind}
                  </span>
                </div>
                <SheetTitle className="mt-1 text-[17px] leading-6 font-semibold tracking-[-0.01em] break-words">
                  {selected.name}
                </SheetTitle>
                <SheetDescription className="text-[13px] leading-5">
                  Revision {selected.revision} · {selected.section}
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-col gap-5 px-5 py-5">
                <dl className="flex flex-col divide-y divide-border/60 text-[12.5px]">
                  <div className="flex items-start justify-between gap-4 pb-3">
                    <dt className="shrink-0 text-muted-foreground">Author</dt>
                    <dd className="flex min-w-0 items-center gap-2 text-end">
                      <PersonAvatar seed={selectedAuthor.email} size={22} />
                      <span className="min-w-0">
                        <span className="block font-medium text-foreground">
                          {selectedAuthor.name}
                        </span>
                        <span className="block text-[11.5px] break-words text-muted-foreground">
                          {selectedAuthor.email}
                        </span>
                      </span>
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-3">
                    <dt className="shrink-0 text-muted-foreground">Updated</dt>
                    <dd className="text-end font-medium tabular-nums">
                      {formatDateTime(selected.updatedAt)}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 py-3">
                    <dt className="shrink-0 text-muted-foreground">Size</dt>
                    <dd className="text-end font-medium tabular-nums">{selected.size}</dd>
                  </div>
                  <div className="flex items-start justify-between gap-4 pt-3">
                    <dt className="shrink-0 text-muted-foreground">Section</dt>
                    <dd className="text-end font-medium">{selected.section}</dd>
                  </div>
                </dl>

                <div className="border-t border-border/70 pt-4">
                  <Button type="button" className="w-full" onClick={() => download(selected)}>
                    <Download aria-hidden />
                    Download
                  </Button>
                  <p className="mt-2 text-[12px] leading-4 text-muted-foreground">
                    The download is simulated; the activity log is updated.
                  </p>
                </div>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      <NewDocumentDialog open={creating} onOpenChange={setCreating} />
    </>
  );
}
