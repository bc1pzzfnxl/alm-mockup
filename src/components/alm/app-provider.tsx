"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  DEMO_NOW,
  acceptanceTestsSeed,
  activitySeed,
  currentUserId,
  documentsSeed,
  gitlabCommitsSeed,
  gitlabReposSeed,
  itemsSeed,
  peopleSeed,
  projectSeed,
  releasesSeed,
  revisionsSeed,
  signOffsSeed,
  specSectionsSeed,
  sprintsSeed,
  wikiPagesSeed,
  workspaceSeed,
} from "@/data";
import type {
  AcceptanceTest,
  AccessRole,
  ActivityEntry,
  ActivityKind,
  DocumentRecord,
  GitLabCommit,
  GitLabRepo,
  Item,
  ItemDraft,
  ItemStatus,
  Person,
  Project,
  Release,
  Revision,
  SignOff,
  SpecSection,
  Sprint,
  TestResult,
  WikiPage,
  Workspace,
} from "@/data/types";
import { nextItemKey } from "@/lib/items";

const STATUS_LABELS: Record<ItemStatus, string> = {
  new: "New",
  "in-progress": "In progress",
  "in-review": "In review",
  done: "Done",
};

const RESULT_LABELS: Record<TestResult, string> = {
  passed: "passed",
  failed: "failed",
  "not-run": "not run",
};

type ActivityInput = {
  kind: ActivityKind;
  subjectKey: string | null;
  subject: string;
  detail: string;
};

type AppContextValue = {
  workspace: Workspace;
  project: Project;
  projects: Project[];
  people: Person[];
  currentUser: Person;
  items: Item[];
  revisions: Revision[];
  activity: ActivityEntry[];
  documents: DocumentRecord[];
  acceptanceTests: AcceptanceTest[];
  signOffs: SignOff[];
  sprints: Sprint[];
  releases: Release[];
  gitlabRepos: GitLabRepo[];
  gitlabCommits: GitLabCommit[];
  specSections: SpecSection[];
  wikiPages: WikiPage[];

  createItem: (draft: ItemDraft) => Item;
  updateItem: (key: string, draft: ItemDraft, reason: string) => Item | null;
  deleteItem: (key: string) => void;
  setItemStatus: (key: string, status: ItemStatus) => void;
  setItemSprint: (key: string, sprintId: string | null) => void;
  setAcceptanceStatus: (id: string, status: TestResult) => void;
  decideSignOff: (id: string, decision: "approved" | "rejected", note?: string) => void;
  addDocument: (input: {
    name: string;
    kind: DocumentRecord["kind"];
    section: string;
  }) => DocumentRecord;
  logDocumentDownload: (document: DocumentRecord) => void;
  addProject: (input: { name: string; key: string; description: string }) => Project;
  inviteMember: (input: { email: string; role: AccessRole }) => Person;
  addRelease: (input: { version: string; name: string; theme: string; endDate: string }) => Release;
};

const AppContext = createContext<AppContextValue | null>(null);

function nameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? email;
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(" ");
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>(itemsSeed);
  const [revisions, setRevisions] = useState<Revision[]>(revisionsSeed);
  const [activity, setActivity] = useState<ActivityEntry[]>(activitySeed);
  const [documents, setDocuments] = useState<DocumentRecord[]>(documentsSeed);
  const [acceptanceTests, setAcceptanceTests] = useState<AcceptanceTest[]>(acceptanceTestsSeed);
  const [signOffs, setSignOffs] = useState<SignOff[]>(signOffsSeed);
  const [people, setPeople] = useState<Person[]>(peopleSeed);
  const [projects, setProjects] = useState<Project[]>([projectSeed]);
  const [releases, setReleases] = useState<Release[]>(releasesSeed);
  const [gitlabRepos] = useState<GitLabRepo[]>(gitlabReposSeed);
  const [gitlabCommits] = useState<GitLabCommit[]>(gitlabCommitsSeed);

  const counter = useRef(0);
  const nextId = useCallback((prefix: string) => {
    counter.current += 1;
    return `${prefix}-new-${counter.current}`;
  }, []);

  const pushActivity = useCallback(
    (input: ActivityInput) => {
      const entry: ActivityEntry = {
        id: nextId("act"),
        kind: input.kind,
        actorId: currentUserId,
        subjectKey: input.subjectKey,
        subject: input.subject,
        detail: input.detail,
        at: DEMO_NOW,
      };
      setActivity((previous) => [entry, ...previous]);
    },
    [nextId],
  );

  const createItem = useCallback(
    (draft: ItemDraft): Item => {
      const key = nextItemKey(items, projectSeed.key);
      const item: Item = {
        key,
        type: draft.type,
        title: draft.title.trim(),
        content: draft.content.trim(),
        reason: draft.reason.trim() || "Initial revision",
        status: draft.status,
        priority: draft.priority,
        assigneeId: draft.assigneeId,
        reporterId: currentUserId,
        sprintId: draft.sprintId,
        releaseId: draft.releaseId,
        createdAt: DEMO_NOW,
        updatedAt: DEMO_NOW,
        revision: 1,
        ...(draft.type === "test-case" ? { result: "not-run" as const } : {}),
      };
      setItems((previous) => [item, ...previous]);
      setRevisions((previous) => [
        ...previous,
        {
          id: nextId("rev"),
          itemKey: key,
          revision: 1,
          authorId: currentUserId,
          at: DEMO_NOW,
          reason: item.reason,
          summary: "Item created",
        },
      ]);
      pushActivity({
        kind: "created",
        subjectKey: key,
        subject: key,
        detail: `Item created in ${projectSeed.name}`,
      });
      return item;
    },
    [items, nextId, pushActivity],
  );

  const updateItem = useCallback(
    (key: string, draft: ItemDraft, reason: string): Item | null => {
      const before = items.find((item) => item.key === key);
      if (!before) return null;
      const nextRevision = before.revision + 1;
      const updated: Item = {
        ...before,
        type: draft.type,
        title: draft.title.trim(),
        content: draft.content.trim(),
        reason: reason.trim() || draft.reason.trim(),
        status: draft.status,
        priority: draft.priority,
        assigneeId: draft.assigneeId,
        sprintId: draft.sprintId,
        releaseId: draft.releaseId,
        updatedAt: DEMO_NOW,
        revision: nextRevision,
      };
      setItems((previous) => previous.map((item) => (item.key === key ? updated : item)));
      setRevisions((previous) => [
        ...previous,
        {
          id: nextId("rev"),
          itemKey: key,
          revision: nextRevision,
          authorId: currentUserId,
          at: DEMO_NOW,
          reason: updated.reason,
          summary: "Item details updated",
        },
      ]);
      pushActivity({
        kind: "updated",
        subjectKey: key,
        subject: `${key} · v${nextRevision}`,
        detail: "Item updated",
      });
      return updated;
    },
    [items, nextId, pushActivity],
  );

  const deleteItem = useCallback(
    (key: string) => {
      const before = items.find((item) => item.key === key);
      if (!before) return;
      setItems((previous) => previous.filter((item) => item.key !== key));
      setRevisions((previous) => previous.filter((revision) => revision.itemKey !== key));
      pushActivity({
        kind: "deleted",
        subjectKey: null,
        subject: key,
        detail: `Item removed from ${projectSeed.name}`,
      });
    },
    [items, pushActivity],
  );

  const setItemStatus = useCallback(
    (key: string, status: ItemStatus) => {
      const before = items.find((item) => item.key === key);
      if (!before || before.status === status) return;
      setItems((previous) =>
        previous.map((item) =>
          item.key === key ? { ...item, status, updatedAt: DEMO_NOW } : item,
        ),
      );
      pushActivity({
        kind: "moved",
        subjectKey: key,
        subject: key,
        detail: `Moved to ${STATUS_LABELS[status]}`,
      });
    },
    [items, pushActivity],
  );

  const setItemSprint = useCallback(
    (key: string, sprintId: string | null) => {
      const before = items.find((item) => item.key === key);
      if (!before || before.sprintId === sprintId) return;
      setItems((previous) =>
        previous.map((item) =>
          item.key === key ? { ...item, sprintId, updatedAt: DEMO_NOW } : item,
        ),
      );
      const sprint = sprintsSeed.find((entry) => entry.id === sprintId);
      pushActivity({
        kind: "moved",
        subjectKey: key,
        subject: key,
        detail: sprint ? `Moved to ${sprint.name}` : "Moved to the backlog",
      });
    },
    [items, pushActivity],
  );

  const setAcceptanceStatus = useCallback(
    (id: string, status: TestResult) => {
      const before = acceptanceTests.find((test) => test.id === id);
      if (!before) return;
      setAcceptanceTests((previous) =>
        previous.map((test) =>
          test.id === id
            ? { ...test, status, lastRunAt: status === "not-run" ? null : DEMO_NOW }
            : test,
        ),
      );
      pushActivity({
        kind: "updated",
        subjectKey: before.requirementKey,
        subject: before.key,
        detail: `Acceptance test marked as ${RESULT_LABELS[status]}`,
      });
    },
    [acceptanceTests, pushActivity],
  );

  const decideSignOff = useCallback(
    (id: string, decision: "approved" | "rejected", note?: string) => {
      const before = signOffs.find((signOff) => signOff.id === id);
      if (!before) return;
      const cleanNote = note?.trim();
      setSignOffs((previous) =>
        previous.map((signOff) =>
          signOff.id === id
            ? {
                ...signOff,
                status: decision,
                decidedAt: DEMO_NOW,
                note: cleanNote || signOff.note,
              }
            : signOff,
        ),
      );
      pushActivity({
        kind: "signed-off",
        subjectKey: before.itemKey,
        subject: before.itemKey,
        detail: `Sign-off ${decision}${cleanNote ? `: ${cleanNote}` : ""}`,
      });
    },
    [signOffs, pushActivity],
  );

  const addDocument = useCallback(
    (input: { name: string; kind: DocumentRecord["kind"]; section: string }): DocumentRecord => {
      const document: DocumentRecord = {
        id: nextId("doc"),
        name: input.name.trim(),
        kind: input.kind,
        revision: "v1",
        authorId: currentUserId,
        updatedAt: DEMO_NOW,
        section: input.section,
        size: "—",
      };
      setDocuments((previous) => [document, ...previous]);
      pushActivity({
        kind: "created",
        subjectKey: document.id,
        subject: document.name,
        detail: "Document created",
      });
      return document;
    },
    [nextId, pushActivity],
  );

  const logDocumentDownload = useCallback(
    (document: DocumentRecord) => {
      setDocuments((previous) =>
        previous.map((entry) =>
          entry.id === document.id ? { ...entry, updatedAt: DEMO_NOW } : entry,
        ),
      );
      pushActivity({
        kind: "downloaded",
        subjectKey: document.id,
        subject: document.name,
        detail: "Document downloaded",
      });
    },
    [pushActivity],
  );

  const addProject = useCallback(
    (input: { name: string; key: string; description: string }): Project => {
      const project: Project = {
        id: nextId("proj"),
        name: input.name.trim(),
        key: input.key.trim().toUpperCase(),
        description: input.description.trim(),
        category: "Internal",
      };
      setProjects((previous) => [...previous, project]);
      pushActivity({
        kind: "created",
        subjectKey: null,
        subject: project.name,
        detail: "Project created",
      });
      return project;
    },
    [nextId, pushActivity],
  );

  const inviteMember = useCallback(
    (input: { email: string; role: AccessRole }): Person => {
      const person: Person = {
        id: nextId("p"),
        name: nameFromEmail(input.email),
        email: input.email.trim(),
        jobTitle: "Invited member",
        access: input.role,
        lastActive: DEMO_NOW,
      };
      setPeople((previous) => [...previous, person]);
      pushActivity({
        kind: "created",
        subjectKey: null,
        subject: person.email,
        detail: `Invited as ${input.role}`,
      });
      return person;
    },
    [nextId, pushActivity],
  );

  const addRelease = useCallback(
    (input: { version: string; name: string; theme: string; endDate: string }): Release => {
      const release: Release = {
        id: nextId("rel"),
        version: input.version.trim(),
        name: input.name.trim(),
        theme: input.theme.trim(),
        startDate: DEMO_NOW.slice(0, 10),
        endDate: input.endDate,
        status: "planned",
      };
      setReleases((previous) => [...previous, release]);
      pushActivity({
        kind: "created",
        subjectKey: null,
        subject: `Release ${release.version}`,
        detail: `${release.name} planned`,
      });
      return release;
    },
    [nextId, pushActivity],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      workspace: workspaceSeed,
      project: projectSeed,
      projects,
      people,
      currentUser: people.find((person) => person.id === currentUserId) ?? people[0],
      items,
      revisions,
      activity,
      documents,
      acceptanceTests,
      signOffs,
      sprints: sprintsSeed,
      releases,
      gitlabRepos,
      gitlabCommits,
      specSections: specSectionsSeed,
      wikiPages: wikiPagesSeed,
      createItem,
      updateItem,
      deleteItem,
      setItemStatus,
      setItemSprint,
      setAcceptanceStatus,
      decideSignOff,
      addDocument,
      logDocumentDownload,
      addProject,
      inviteMember,
      addRelease,
    }),
    [
      projects,
      people,
      items,
      revisions,
      activity,
      documents,
      acceptanceTests,
      signOffs,
      releases,
      gitlabRepos,
      gitlabCommits,
      createItem,
      updateItem,
      deleteItem,
      setItemStatus,
      setItemSprint,
      setAcceptanceStatus,
      decideSignOff,
      addDocument,
      logDocumentDownload,
      addProject,
      inviteMember,
      addRelease,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp() must be used inside <AppProvider>");
  return context;
}
