"use client";

import { useApp } from "@/components/alm/app-provider";
import { TonePill } from "@/components/alm/item-meta";
import { PageHeader } from "@/components/alm/page-header";
import { PersonAvatar } from "@/components/alm/person-avatar";
import { CardLabel, Panel } from "@/components/alm/ui";
import { personById } from "@/data";
import type { SpecSection } from "@/data/types";
import { formatDate } from "@/lib/format";

const SPEC_STATUS: Record<SpecSection["status"], { label: string; tone: string }> = {
  approved: { label: "Approved", tone: "var(--alm-green)" },
  "in-review": { label: "In review", tone: "var(--alm-amber)" },
  draft: { label: "Draft", tone: "var(--muted-foreground)" },
};

/** Specification: sticky table of contents next to the agreed scope, section by section. */
export function SpecificationView() {
  const { specSections, people, project } = useApp();

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="Overview"
        title="Specification"
        badge={<TonePill tone="var(--alm-blue)">v3</TonePill>}
        description={`The agreed scope and behaviour of ${project.name}, section by section.`}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <Panel as="div" className="p-4">
            <CardLabel>Contents</CardLabel>
            <nav aria-label="Specification sections" className="mt-3">
              <ol className="flex flex-col gap-0.5">
                {specSections.map((section) => {
                  const status = SPEC_STATUS[section.status];
                  return (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="group flex items-start gap-2.5 rounded-lg px-2 py-2 transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        <span className="mt-px w-4 shrink-0 text-right font-mono text-[11.5px] leading-5 text-muted-foreground tabular-nums">
                          {section.number}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] leading-5 font-medium break-words text-foreground/90 group-hover:text-foreground">
                            {section.title}
                          </span>
                          <span className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                            <span
                              aria-hidden
                              className="size-1.5 shrink-0 rounded-full"
                              style={{ background: status.tone }}
                            />
                            {status.label}
                          </span>
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </Panel>
        </aside>

        <div className="flex min-w-0 flex-col gap-5">
          {specSections.map((section) => {
            const status = SPEC_STATUS[section.status];
            const owner = personById(people, section.ownerId);
            return (
              <section key={section.id} id={section.id} className="scroll-mt-6">
                <Panel as="article" className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        aria-hidden
                        className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-muted font-mono text-[11.5px] font-semibold text-muted-foreground"
                      >
                        {section.number}
                      </span>
                      <h2 className="text-[17px] leading-6 font-semibold tracking-[-0.01em] text-balance text-foreground">
                        {section.title}
                      </h2>
                    </div>
                    <TonePill tone={status.tone} dot>
                      {status.label}
                    </TonePill>
                  </div>

                  <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] text-muted-foreground">
                    <PersonAvatar seed={owner.email} size={18} />
                    <span className="font-medium text-foreground/80">{owner.name}</span>
                    <span aria-hidden>·</span>
                    <span>Updated {formatDate(section.updatedAt)}</span>
                  </p>

                  <div className="mt-4 flex flex-col gap-3">
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph} className="text-[13.5px] leading-6 text-foreground/85">
                        {paragraph}
                      </p>
                    ))}
                    {section.bullets?.length ? (
                      <ul className="flex list-disc flex-col gap-1.5 ps-5 text-[13.5px] leading-6 text-foreground/85 marker:text-muted-foreground/70">
                        {section.bullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </Panel>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
