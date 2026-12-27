import type { Metadata } from "next";

import { ChartsView } from "@/components/alm/views/charts-view";

export const metadata: Metadata = {
  title: "Charts",
};

export default function Page() {
  return <ChartsView />;
}
