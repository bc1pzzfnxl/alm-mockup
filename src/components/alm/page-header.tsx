import { ArrowLeft } from "@keyline-icons/react";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/components/panelo-ui/lib/utils";

export type Crumb = { label: string; href?: string };

/**
 * Standard screen header: breadcrumb, optional back link, eyebrow, title,
 * optional badge and description, plus page actions on the right.
 */
export function PageHeader({
  crumbs,
  back,
  eyebrow,
  title,
  badge,
  description,
  actions,
  className,
}: {
  crumbs?: Crumb[];
  back?: { label: string; href: string };
  eyebrow?: string;
  title: ReactNode;
  badge?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-6 flex flex-col gap-3", className)}>
      {crumbs?.length ? (
        <nav aria-label="Breadcrumb" className="text-[12.5px] leading-5 text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            {crumbs.map((crumb, index) => {
              const last = index === crumbs.length - 1;
              return (
                <li key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                  {crumb.href && !last ? (
                    <Link
                      href={crumb.href}
                      className="inline-block rounded-sm py-0.5 -my-0.5 transition-colors hover:text-foreground"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className={last ? "font-medium text-foreground/80" : undefined}>
                      {crumb.label}
                    </span>
                  )}
                  {!last ? (
                    <span aria-hidden className="text-muted-foreground">
                      /
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </nav>
      ) : null}

      {back ? (
        <Link
          href={back.href}
          className="inline-flex h-7 w-fit items-center gap-1.5 rounded-md text-[13px] font-medium text-alm-blue transition-colors hover:text-alm-blue/80"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {back.label}
        </Link>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          {eyebrow ? (
            <p className="mb-1 text-[11.5px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
              {eyebrow}
            </p>
          ) : null}
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-balance text-foreground sm:text-[28px]">
              {title}
            </h1>
            {badge}
          </div>
          {description ? (
            <p className="mt-1.5 max-w-2xl text-[13.5px] leading-5 text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </header>
  );
}
