import type { Metadata } from "next";

import { ReleasesView } from "@/components/alm/views/releases-view";

export const metadata: Metadata = {
  title: "Releases",
};

export default function Page() {
  return <ReleasesView />;
}
