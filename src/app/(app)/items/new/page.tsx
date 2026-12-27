import type { Metadata } from "next";
import { Suspense } from "react";

import { NewItemView } from "@/components/alm/views/new-item-view";

export const metadata: Metadata = {
  title: "Create an item",
};

export default function NewItemPage() {
  return (
    <Suspense fallback={<div className="h-[420px] rounded-xl border border-border/70 bg-card" />}>
      <NewItemView />
    </Suspense>
  );
}
