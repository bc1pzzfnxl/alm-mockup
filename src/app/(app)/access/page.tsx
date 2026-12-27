import type { Metadata } from "next";

import { AccessView } from "@/components/alm/views/access-view";

export const metadata: Metadata = {
  title: "Access",
};

export default function Page() {
  return <AccessView />;
}
