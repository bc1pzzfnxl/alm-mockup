import type { Metadata } from "next";

import { SettingsView } from "@/components/alm/views/settings-view";

export const metadata: Metadata = {
  title: "Settings",
};

export default function Page() {
  return <SettingsView />;
}
