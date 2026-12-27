import type { Metadata } from "next";

import { AdminView } from "@/components/alm/views/admin-view";

export const metadata: Metadata = {
  title: "Administration",
};

export default function Page() {
  return <AdminView />;
}
