import type { Metadata } from "next";

import { SpecificationView } from "@/components/alm/views/specification-view";

export const metadata: Metadata = {
  title: "Specification",
};

export default function Page() {
  return <SpecificationView />;
}
