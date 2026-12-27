import type { Metadata } from "next";

import { GitLabView } from "@/components/alm/views/gitlab-view";

export const metadata: Metadata = {
  title: "GitLab",
};

export default function Page() {
  return <GitLabView />;
}
