import type { Metadata } from "next";
import { Suspense } from "react";

import { ItemFormView } from "@/components/alm/views/item-form-view";
import { Skeleton } from "@/components/ui/skeleton";
import { itemsSeed } from "@/data";

/** Every seeded key is prerendered; any other key renders the in-app "not found" state. */
export function generateStaticParams() {
  return itemsSeed.map((item) => ({ key: item.key }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ key: string }>;
}): Promise<Metadata> {
  const { key } = await params;
  const item = itemsSeed.find((entry) => entry.key === decodeURIComponent(key));
  // Keys created in the browser have no server record yet; the in-app view handles unknown keys.
  return { title: item ? `${item.key} · ${item.title}` : "Item" };
}

/** Reads the route params inside Suspense so the shell stays instant while the key resolves. */
async function ItemRoute({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  return <ItemFormView itemKey={decodeURIComponent(key)} />;
}

function ItemFallback() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Loading item">
      <Skeleton className="h-16 w-2/3" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Skeleton className="h-[560px]" />
        <Skeleton className="h-[280px]" />
      </div>
    </div>
  );
}

export default function ItemPage({ params }: { params: Promise<{ key: string }> }) {
  return (
    <Suspense fallback={<ItemFallback />}>
      <ItemRoute params={params} />
    </Suspense>
  );
}
