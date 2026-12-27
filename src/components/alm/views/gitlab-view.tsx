"use client";

import { GitBranch, GitCommitHorizontal } from "@keyline-icons/react";
import Link from "next/link";

import { useApp } from "@/components/alm/app-provider";
import { TonePill } from "@/components/alm/item-meta";
import { PageHeader } from "@/components/alm/page-header";
import { PersonAvatar } from "@/components/alm/person-avatar";
import { Panel } from "@/components/alm/ui";
import { personById } from "@/data";
import { formatDate, formatDateTime } from "@/lib/format";

const REPO_TONE = "var(--alm-amber)";

const ITEM_LINK =
  "inline-flex h-6 items-center rounded-sm font-mono text-[11.5px] text-alm-blue underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

/** GitLab: repositories with their open merge requests, then the recent commit feed. */
export function GitLabView() {
  const { gitlabRepos, gitlabCommits, people } = useApp();

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="Governance"
        title="GitLab"
        description="Repositories, merge requests and commits linked to Mistral items."
      />

      <section aria-label="Repositories" className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {gitlabRepos.map((repo) => (
          <Panel key={repo.id} className="flex flex-col p-5">
            <div className="flex items-start gap-3">
              <span
                aria-hidden
                className="grid size-9 shrink-0 place-items-center rounded-lg"
                style={{
                  backgroundColor: `color-mix(in oklab, ${REPO_TONE} 13%, transparent)`,
                  color: `color-mix(in oklab, ${REPO_TONE} 72%, var(--foreground))`,
                }}
              >
                <GitBranch className="size-[18px]" />
              </span>
              <div className="min-w-0">
                <h2 className="text-[15px] leading-5 font-semibold tracking-[-0.01em] break-words text-foreground">
                  {repo.name}
                </h2>
                <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
                  {repo.description}
                </p>
              </div>
            </div>

            <p className="mt-3 text-[12px] leading-5 text-muted-foreground">
              Default branch{" "}
              <span className="font-mono text-foreground/80">{repo.defaultBranch}</span> · Updated{" "}
              {formatDate(repo.lastActivityAt)} · {repo.linkedItems} linked item
              {repo.linkedItems === 1 ? "" : "s"}
            </p>

            <div className="mt-4 border-t border-border/70 pt-4">
              <h3 className="text-[11px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
                Open merge requests
              </h3>
              {repo.openMrs.length ? (
                <ul className="mt-3 flex flex-col gap-3">
                  {repo.openMrs.map((mr) => {
                    const author = personById(people, mr.authorId);
                    return (
                      <li key={mr.id} className="flex flex-col gap-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <TonePill tone="var(--muted-foreground)">{mr.id}</TonePill>
                          <span className="min-w-0 text-[13px] leading-5 font-medium break-words text-foreground">
                            {mr.title}
                          </span>
                        </div>
                        <p className="font-mono text-[11.5px] leading-4 break-all text-muted-foreground">
                          {mr.branch}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <PersonAvatar seed={author.email} size={18} />
                            <span className="text-foreground/80">{author.name}</span>
                          </span>
                          <Link
                            href={`/items/${encodeURIComponent(mr.itemKey)}`}
                            aria-label={`Open item ${mr.itemKey}`}
                            className={ITEM_LINK}
                          >
                            {mr.itemKey}
                          </Link>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-2 text-[13px] text-muted-foreground">No open merge requests.</p>
              )}
            </div>
          </Panel>
        ))}
      </section>

      <Panel className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.01em]">
            <GitCommitHorizontal aria-hidden className="size-4 text-muted-foreground" />
            Recent commits
          </h2>
          <span className="text-[12px] text-muted-foreground">
            {gitlabCommits.length} commit{gitlabCommits.length === 1 ? "" : "s"}
          </span>
        </div>

        <ul className="mt-4 flex flex-col divide-y divide-border/60">
          {gitlabCommits.map((commit) => {
            const author = personById(people, commit.authorId);
            const repo = gitlabRepos.find((entry) => entry.id === commit.repoId);
            return (
              <li
                key={commit.sha}
                className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex min-w-0 flex-1 basis-[280px] flex-col gap-1.5">
                  <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11.5px] leading-4 text-muted-foreground">
                      {commit.sha}
                    </span>
                    <span className="min-w-0 text-[13px] leading-5 font-medium break-words text-foreground">
                      {commit.message}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <PersonAvatar seed={author.email} size={18} />
                      <span className="text-foreground/80">{author.name}</span>
                    </span>
                    <span>{repo?.name ?? "Unknown repository"}</span>
                    <span>
                      {commit.itemKey ? (
                        <Link
                          href={`/items/${encodeURIComponent(commit.itemKey)}`}
                          aria-label={`Open item ${commit.itemKey}`}
                          className={ITEM_LINK}
                        >
                          {commit.itemKey}
                        </Link>
                      ) : (
                        <>
                          <span aria-hidden>—</span>
                          <span className="sr-only">No linked item</span>
                        </>
                      )}
                    </span>
                  </div>
                </div>
                <time
                  dateTime={commit.at}
                  className="shrink-0 text-[12px] leading-5 whitespace-nowrap text-muted-foreground tabular-nums"
                >
                  {formatDateTime(commit.at)}
                </time>
              </li>
            );
          })}
        </ul>
      </Panel>
    </div>
  );
}
