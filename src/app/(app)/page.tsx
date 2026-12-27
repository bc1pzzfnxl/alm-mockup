import type { Metadata } from "next";

import { HomeView } from "@/components/alm/views/home-view";

export const metadata: Metadata = {
  title: "Project home",
};

export default function HomePage() {
  return <HomeView />;
}
