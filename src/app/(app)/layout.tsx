import type { ReactNode } from "react";

import { AppProvider } from "@/components/alm/app-provider";
import { AppShell } from "@/components/alm/app-shell";
import { Toaster } from "@/components/ui/sonner";

/** Signed-in application shell: provider, sidebar, top bar, palette and toasts. */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <AppProvider>
      <AppShell>{children}</AppShell>
      <Toaster />
    </AppProvider>
  );
}
