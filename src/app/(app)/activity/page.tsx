import type { Metadata } from "next";

import { ActivityView } from "@/components/alm/views/activity-view";

export const metadata: Metadata = {
  title: "Activity log",
};

export default function Page() {
  return <ActivityView />;
}
