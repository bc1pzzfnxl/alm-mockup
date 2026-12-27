import type { Person, Project, Workspace } from "./types";

/** Fixed "now" of the mockup so relative dates and new revisions stay deterministic. */
export const DEMO_NOW = "2026-12-27T10:00:00Z";

export const workspaceSeed: Workspace = {
  id: "ws-atlas",
  name: "Atlas",
  plan: "Enterprise",
  region: "eu-west",
  defaultProjectId: "p-mistral",
};

export const projectSeed: Project = {
  id: "p-mistral",
  name: "Mistral",
  key: "TA",
  description: "Traceability and release readiness for the Mistral platform.",
  category: "Demo",
};

export const currentUserId = "p-ines";

export const peopleSeed: Person[] = [
  {
    id: "p-ines",
    name: "Ines Rahal",
    email: "ines@atlas.test",
    jobTitle: "Project administrator",
    access: "Administrator",
    lastActive: "2026-12-27T09:55:00Z",
  },
  {
    id: "p-marc",
    name: "Marc Delacroix",
    email: "marc@atlas.test",
    jobTitle: "Systems engineer",
    access: "Author",
    lastActive: "2026-12-27T08:50:00Z",
  },
  {
    id: "p-sofia",
    name: "Sofia Mendez",
    email: "sofia@atlas.test",
    jobTitle: "Quality lead",
    access: "Reviewer",
    lastActive: "2026-12-26T17:10:00Z",
  },
  {
    id: "p-yanis",
    name: "Yanis Bensaïd",
    email: "yanis@atlas.test",
    jobTitle: "Product owner",
    access: "Author",
    lastActive: "2026-12-24T15:30:00Z",
  },
];

export function personById(people: Person[], id: string): Person {
  return people.find((person) => person.id === id) ?? people[0];
}
