/**
 * Domain types for the ALM mockup. They are the shape the seeded data takes and
 * the shape a real backend should return when the mock is wired up.
 */

export type ItemType = "requirement" | "task" | "defect" | "test-case";

export type ItemStatus = "new" | "in-progress" | "in-review" | "done";

export type Priority = "low" | "medium" | "high" | "critical";

export type TestResult = "passed" | "failed" | "not-run";

export type AccessRole = "Administrator" | "Author" | "Reviewer" | "Viewer";

export interface Person {
  id: string;
  name: string;
  email: string;
  jobTitle: string;
  access: AccessRole;
  lastActive: string;
}

export interface Workspace {
  id: string;
  name: string;
  plan: string;
  region: string;
  defaultProjectId: string;
}

export interface Project {
  id: string;
  name: string;
  key: string;
  description: string;
  category: "Demo" | "Internal" | "Product";
}

export interface Item {
  key: string;
  type: ItemType;
  title: string;
  content: string;
  reason: string;
  status: ItemStatus;
  priority: Priority;
  assigneeId: string;
  reporterId: string;
  sprintId: string | null;
  releaseId: string | null;
  createdAt: string;
  updatedAt: string;
  revision: number;
  /** Execution result, set on test cases only. */
  result?: TestResult;
}

export interface Revision {
  id: string;
  itemKey: string;
  revision: number;
  authorId: string;
  at: string;
  reason: string;
  summary: string;
}

export interface Sprint {
  id: string;
  name: string;
  goal: string;
  startDate: string;
  endDate: string;
  status: "active" | "planned" | "completed";
}

export interface Release {
  id: string;
  version: string;
  name: string;
  theme: string;
  startDate: string;
  endDate: string;
  status: "released" | "in-progress" | "planned";
}

export type ActivityKind =
  | "created"
  | "updated"
  | "deleted"
  | "downloaded"
  | "moved"
  | "signed-off"
  | "commented"
  | "released";

export interface ActivityEntry {
  id: string;
  kind: ActivityKind;
  actorId: string;
  /** Set when the entry points at a tracked item, so the log can link to it. */
  subjectKey: string | null;
  subject: string;
  detail: string;
  at: string;
}

export interface DocumentRecord {
  id: string;
  name: string;
  kind: "Markdown" | "PDF" | "DOCX" | "XLSX";
  revision: string;
  authorId: string;
  updatedAt: string;
  section: string;
  size: string;
}

export interface AcceptanceTest {
  id: string;
  key: string;
  title: string;
  requirementKey: string;
  status: TestResult;
  lastRunAt: string | null;
  ownerId: string;
  scenario: string;
}

export interface SignOff {
  id: string;
  itemKey: string;
  title: string;
  summary: string;
  requestedFromId: string;
  requestedAt: string;
  status: "pending" | "approved" | "rejected";
  impact: "Low" | "Medium" | "High";
  decidedAt: string | null;
  note?: string;
}

export interface GitLabMergeRequest {
  id: string;
  title: string;
  branch: string;
  authorId: string;
  itemKey: string;
}

export interface GitLabRepo {
  id: string;
  name: string;
  description: string;
  defaultBranch: string;
  lastActivityAt: string;
  linkedItems: number;
  openMrs: GitLabMergeRequest[];
}

export interface GitLabCommit {
  sha: string;
  message: string;
  authorId: string;
  at: string;
  repoId: string;
  itemKey: string | null;
}

export interface WikiSection {
  heading: string;
  body: string;
}

export interface WikiPage {
  slug: string;
  title: string;
  excerpt: string;
  tags: string[];
  authorId: string;
  updatedAt: string;
  sections: WikiSection[];
}

export interface SpecSection {
  id: string;
  number: string;
  title: string;
  status: "approved" | "in-review" | "draft";
  ownerId: string;
  updatedAt: string;
  paragraphs: string[];
  bullets?: string[];
}

/** Fields collected by the create-item form; the store derives key, dates and revision. */
export interface ItemDraft {
  type: ItemType;
  title: string;
  content: string;
  reason: string;
  priority: Priority;
  status: ItemStatus;
  assigneeId: string;
  sprintId: string | null;
  releaseId: string | null;
}
