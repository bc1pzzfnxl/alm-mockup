import type { Metadata } from "next";

import { ItemsListView } from "@/components/alm/views/items-list-view";

export const metadata: Metadata = {
  title: "Defects",
};

export default function Page() {
  return <ItemsListView type="defect" />;
}
