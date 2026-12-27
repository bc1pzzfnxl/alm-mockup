import type { Metadata } from "next";

import { WikiView } from "@/components/alm/views/wiki-view";

export const metadata: Metadata = {
  title: "Wiki",
};

export default function Page() {
  return <WikiView />;
}
