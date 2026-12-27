import type { Metadata } from "next";

import { BacklogView } from "@/components/alm/views/backlog-view";

export const metadata: Metadata = {
  title: "Backlog and sprints",
};

export default function Page() {
  return <BacklogView />;
}
