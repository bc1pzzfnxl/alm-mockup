import type { Metadata } from "next";

import { AcceptanceTestsView } from "@/components/alm/views/acceptance-tests-view";

export const metadata: Metadata = {
  title: "Acceptance tests",
};

export default function Page() {
  return <AcceptanceTestsView />;
}
