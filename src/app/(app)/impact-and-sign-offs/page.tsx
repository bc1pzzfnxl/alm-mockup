import type { Metadata } from "next";

import { SignOffsView } from "@/components/alm/views/sign-offs-view";

export const metadata: Metadata = {
  title: "Impact and sign-offs",
};

export default function Page() {
  return <SignOffsView />;
}
