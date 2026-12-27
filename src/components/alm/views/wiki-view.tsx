"use client";

import { Search } from "@keyline-icons/react";
import { useMemo, useState } from "react";

import { Button } from "@/components/panelo-ui/ui/button";
import { Input } from "@/components/panelo-ui/ui/input";
import { cn } from "@/components/panelo-ui/lib/utils";
import { useApp } from "@/components/alm/app-provider";
import { TonePill } from "@/components/alm/item-meta";
import { PageHeader } from "@/components/alm/page-header";
import { PersonAvatar } from "@/components/alm/person-avatar";
import { Panel } from "@/components/alm/ui";
import { personById } from "@/data";
import { formatDate } from "@/lib/format";

/** Wiki: searchable page list on the left, the selected article on the right. */
export function WikiView() {
  const { wikiPages, people, project } = useApp();
  const [selectedSlug, setSelectedSlug] = useState(() => wikiPages[0]?.slug ?? "");
  const [query, setQuery] = useState("");

  const needle = query.trim().toLowerCase();

  const filteredPages = useMemo(() => {
    if (!needle) return wikiPages;
    return wikiPages.filter((page) =>
      [
        page.title,
        page.excerpt,
        page.tags.join(" "),
        ...page.sections.flatMap((s) => [s.heading, s.body]),
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle),
    );
  }, [needle, wikiPages]);

  const selected = wikiPages.find((page) => page.slug === selectedSlug) ?? wikiPages[0];
  const author = selected ? personById(people, selected.authorId) : undefined;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="Workspace"
        title="Wiki"
        description={`How ${project.name} is run: onboarding, lifecycle, traceability and release rules.`}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[290px_minmax(0,1fr)]">
        <aside className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <Panel as="div" className="p-3">
            <div className="relative flex items-center">
              <Search
                aria-hidden
                className="pointer-events-none absolute start-2.5 size-3.5 text-muted-foreground"
              />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search wiki pages"
                aria-label="Search wiki pages"
                className="ps-8"
              />
            </div>

            {filteredPages.length ? (
              <nav aria-label="Wiki pages" className="mt-4">
                <ul className="flex flex-col gap-0.5">
                  {filteredPages.map((page) => {
                    const active = selected?.slug === page.slug;
                    return (
                      <li key={page.slug}>
                        <button
                          type="button"
                          onClick={() => setSelectedSlug(page.slug)}
                          aria-current={active ? "true" : undefined}
                          className={cn(
                            "flex w-full flex-col gap-1 rounded-lg px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            active ? "bg-muted ring-1 ring-border" : "hover:bg-muted/60",
                          )}
                        >
                          <span className="text-[13px] leading-5 font-medium break-words text-foreground">
                            {page.title}
                          </span>
                          <span className="line-clamp-2 text-[11.5px] leading-4 text-muted-foreground">
                            {page.excerpt}
                          </span>
                          <span className="text-[11px] leading-4 text-muted-foreground">
                            Updated {formatDate(page.updatedAt)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ) : (
              <div className="px-3 py-6 text-center">
                <p className="text-[12.5px] leading-5 text-muted-foreground">
                  No pages match “{query.trim()}”.
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="mt-2"
                  onClick={() => setQuery("")}
                >
                  Clear search
                </Button>
              </div>
            )}
          </Panel>
        </aside>

        <div className="min-w-0">
          <Panel as="article" className="p-5 sm:p-7">
            {selected && author ? (
              <>
                <div className="flex flex-wrap items-center gap-1.5">
                  {selected.tags.map((tag) => (
                    <TonePill
                      key={tag}
                      tone="var(--muted-foreground)"
                      className="h-5 px-2 text-[11px]"
                    >
                      {tag}
                    </TonePill>
                  ))}
                </div>
                <h2 className="mt-3 text-[24px] leading-tight font-semibold tracking-[-0.02em] text-balance text-foreground">
                  {selected.title}
                </h2>
                <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-muted-foreground">
                  <PersonAvatar seed={author.email} size={20} />
                  <span className="font-medium text-foreground/80">{author.name}</span>
                  <span aria-hidden>·</span>
                  <span>Updated {formatDate(selected.updatedAt)}</span>
                </p>

                <div className="mt-6 flex flex-col gap-6">
                  {selected.sections.map((section) => (
                    <section key={section.heading}>
                      <h3 className="text-[16px] leading-6 font-semibold tracking-[-0.01em] text-foreground">
                        {section.heading}
                      </h3>
                      <p className="mt-2 text-[13.5px] leading-6 text-foreground/85">
                        {section.body}
                      </p>
                    </section>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-[13px] text-muted-foreground">No wiki pages yet.</p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
