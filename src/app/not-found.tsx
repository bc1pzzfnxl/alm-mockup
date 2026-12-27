import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/panelo-ui/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-background px-6 py-12 text-center">
      <div className="w-full max-w-lg rounded-xl border border-border/70 bg-card p-8 text-card-foreground shadow-xs">
        <div className="flex items-center justify-center gap-2.5">
          <Image src="/logo.svg" alt="" width={30} height={23} />
          <span className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">ALM</span>
        </div>
        <p className="mt-6 text-[12px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          404
        </p>
        <h1 className="mt-2 text-[26px] leading-tight font-semibold tracking-[-0.02em] text-balance text-foreground">
          This page is not part of the project
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[13.5px] leading-6 text-muted-foreground">
          The address may be wrong, or the page was moved. Go back to the project home or use Go to…
          (⌘K) to jump to a section.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Button asChild>
            <Link href="/">Back to project home</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/wiki">Open documentation</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
