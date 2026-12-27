"use client";

import {
  BookOpen,
  BookOpenText,
  Building,
  ChartPie,
  ChevronsUpDown,
  Columns3,
  FileText,
  FolderOpen,
  GitBranch,
  History,
  House,
  ListChecks,
  ListTodo,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Rocket,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Users,
  type IconProps,
} from "@keyline-icons/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { toast } from "sonner";

import {
  flipTheme,
  ThemeToggle,
} from "@/components/panelo-ui/blocks/dashboard-pages/sixteen/parts";
import { Button } from "@/components/panelo-ui/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/panelo-ui/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/panelo-ui/ui/dropdown-menu";
import { Input } from "@/components/panelo-ui/ui/input";
import { Sheet, SheetContent, SheetTitle } from "@/components/panelo-ui/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/panelo-ui/ui/tooltip";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/components/panelo-ui/lib/utils";
import type { ItemType } from "@/data/types";
import { ITEM_TYPE_META } from "./item-meta";
import { useApp } from "./app-provider";
import { PersonAvatar } from "./person-avatar";

type Icon = ComponentType<IconProps>;

type NavEntry = { href: string; label: string; icon: Icon };
type NavGroup = { label: string; items: NavEntry[] };

/** Sidebar destinations, in the same order as the reference screens and grouped for scanning. */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { href: "/", label: "Project home", icon: House },
      { href: "/specification", label: "Specification", icon: BookOpenText },
      { href: "/documents", label: "Documents", icon: FolderOpen },
      { href: "/charts", label: "Charts", icon: ChartPie },
    ],
  },
  {
    label: "Work",
    items: [
      { href: "/board", label: "Board", icon: Columns3 },
      { href: "/backlog", label: "Backlog and sprints", icon: ListTodo },
      { href: "/requirements", label: "Requirements", icon: FileText },
      { href: "/acceptance-tests", label: "Acceptance tests", icon: ListChecks },
    ],
  },
  {
    label: "Governance",
    items: [
      { href: "/impact-and-sign-offs", label: "Impact and sign-offs", icon: ShieldCheck },
      { href: "/releases", label: "Releases", icon: Rocket },
      { href: "/gitlab", label: "GitLab", icon: GitBranch },
      { href: "/activity", label: "Activity log", icon: History },
    ],
  },
  {
    label: "Workspace",
    items: [
      { href: "/access", label: "Access", icon: Users },
      { href: "/wiki", label: "Wiki", icon: BookOpen },
    ],
  },
];

const UTILITY_PAGES: NavEntry[] = [
  { href: "/admin", label: "Administration", icon: Building },
  { href: "/settings", label: "Settings", icon: Settings },
];

const ALL_PAGES = [...NAV_GROUPS.flatMap((group) => group.items), ...UTILITY_PAGES];

function isActive(href: string, pathname: string, activeItemType: ItemType | null): boolean {
  if (href === "/") return pathname === "/";
  if (pathname === "/items/new") return href === "/backlog";
  if (pathname.startsWith("/items/")) {
    if (href === "/requirements") return activeItemType === "requirement";
    if (href === "/acceptance-tests") return activeItemType === "test-case";
    if (href === "/backlog") return activeItemType === "task" || activeItemType === "defect";
    return false;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

/* --------------------------------- Sidebar -------------------------------- */

function SidebarContent({
  pathname,
  activeItemType,
  collapsed,
  onToggleCollapse,
  onNavigate,
  onNewProject,
}: {
  pathname: string;
  activeItemType: ItemType | null;
  collapsed: boolean;
  onToggleCollapse?: () => void;
  onNavigate?: () => void;
  onNewProject: () => void;
}) {
  const { workspace, project, projects, currentUser } = useApp();
  const router = useRouter();

  const switchProject = (next: { id: string; name: string }) => {
    onNavigate?.();
    if (next.id === project.id) return;
    router.push("/");
    toast(`Switched to ${next.name}`, {
      description: "The seeded demo data still comes from Mistral.",
    });
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      {/* Project switcher */}
      <div className="flex items-center gap-1 px-3 pt-2.5 pb-1">
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Project: ${project.name}. Switch project`}
            className={cn(
              "flex h-10 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-xl px-2 text-left transition-colors outline-none hover:bg-white/[0.07] focus-visible:ring-2 focus-visible:ring-sidebar-ring",
              collapsed && "justify-center px-0",
            )}
          >
            <span
              aria-hidden
              className="grid size-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-[#5b6cf0] to-[#3b49c4] text-[13px] font-bold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]"
            >
              {project.name.slice(0, 1)}
            </span>
            {collapsed ? null : (
              <>
                <span className="min-w-0 flex-1">
                  <span
                    title={project.name}
                    className="block truncate text-[13.5px] leading-4 font-semibold text-white"
                  >
                    {project.name}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] leading-4 text-white/50">
                    {workspace.name} workspace
                  </span>
                </span>
                <ChevronsUpDown aria-hidden className="size-4 shrink-0 text-white/40" />
              </>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-60">
            <DropdownMenuLabel className="text-[12px] text-muted-foreground">
              {workspace.name} workspace
            </DropdownMenuLabel>
            {projects.map((entry) => (
              <DropdownMenuItem key={entry.id} onClick={() => switchProject(entry)}>
                <span className="grid size-5 shrink-0 place-items-center rounded-md bg-primary/12 text-[10px] font-bold text-alm-blue">
                  {entry.name.slice(0, 1)}
                </span>
                <span title={entry.name} className="min-w-0 flex-1 truncate">
                  {entry.name}
                </span>
                {entry.id === project.id ? (
                  <span className="text-[11px] text-muted-foreground">Current</span>
                ) : null}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                onNavigate?.();
                onNewProject();
              }}
            >
              <Plus aria-hidden className="size-4" />
              New project…
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        {onToggleCollapse && !collapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-white/45 transition-colors outline-none hover:bg-white/[0.07] hover:text-white focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <PanelLeftClose aria-hidden className="size-[18px]" />
          </button>
        ) : null}
      </div>

      {onToggleCollapse && collapsed ? (
        <div className="flex justify-center px-3 pt-1">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="grid size-8 cursor-pointer place-items-center rounded-lg text-white/45 transition-colors outline-none hover:bg-white/[0.07] hover:text-white focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <PanelLeftOpen aria-hidden className="size-[18px]" />
          </button>
        </div>
      ) : null}

      {/* Navigation */}
      <nav
        aria-label="Project navigation"
        className="min-h-0 flex-1 overflow-y-auto px-3 pt-0.5 pb-2 [scrollbar-color:rgb(255_255_255/0.15)_transparent] [scrollbar-width:thin]"
      >
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p
              className={cn(
                "px-2.5 pt-3 pb-1 text-[10.5px] leading-4 font-semibold tracking-[0.13em] text-white/60 uppercase",
                collapsed && "sr-only",
              )}
            >
              {group.label}
            </p>
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = isActive(item.href, pathname, activeItemType);
                const link = (
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                      collapsed && "justify-center px-0",
                      active
                        ? "bg-sidebar-primary text-white shadow-[0_1px_2px_rgb(0_0_0/0.25)]"
                        : "text-white/70 hover:bg-white/[0.07] hover:text-white",
                    )}
                  >
                    <item.icon aria-hidden className="size-[17px] shrink-0 opacity-90" />
                    {collapsed ? null : <span className="truncate">{item.label}</span>}
                  </Link>
                );
                return (
                  <li key={item.href}>
                    {collapsed ? (
                      <Tooltip>
                        <TooltipTrigger asChild>{link}</TooltipTrigger>
                        <TooltipContent side="right">{item.label}</TooltipContent>
                      </Tooltip>
                    ) : (
                      link
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Workspace card + documentation */}
      <div className="border-t border-white/10 p-3">
        {collapsed ? (
          <div className="flex flex-col items-center gap-1.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href="/admin"
                  onClick={onNavigate}
                  aria-label={`${workspace.name} workspace administration`}
                  className="grid size-9 place-items-center rounded-lg text-white/65 transition-colors outline-none hover:bg-white/[0.07] hover:text-white focus-visible:ring-2 focus-visible:ring-sidebar-ring"
                >
                  <Building aria-hidden className="size-[18px]" />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">Atlas administration</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href="/wiki"
                  onClick={onNavigate}
                  aria-label="Documentation"
                  className="grid size-9 place-items-center rounded-lg text-white/65 transition-colors outline-none hover:bg-white/[0.07] hover:text-white focus-visible:ring-2 focus-visible:ring-sidebar-ring"
                >
                  <BookOpen aria-hidden className="size-[18px]" />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right">Documentation</TooltipContent>
            </Tooltip>
          </div>
        ) : (
          <>
            <Link
              href="/admin"
              onClick={onNavigate}
              className="block rounded-xl bg-white/[0.06] p-2.5 ring-1 ring-white/10 transition-colors outline-none hover:bg-white/[0.09] focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            >
              <div className="flex items-start gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 text-white">
                  <Building aria-hidden className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] leading-4 font-semibold text-white">
                    {workspace.name}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-4 text-white/55">
                    Administration · {currentUser.jobTitle}
                  </span>
                </span>
                <Settings aria-hidden className="size-4 shrink-0 text-white/45" />
              </div>
            </Link>
            <Link
              href="/wiki"
              onClick={onNavigate}
              className="mt-1 flex h-8 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium text-white/65 transition-colors outline-none hover:bg-white/[0.07] hover:text-white focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            >
              <BookOpen aria-hidden className="size-4" />
              Documentation
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ New project ------------------------------- */

function NewProjectDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open ? <NewProjectForm onClose={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function NewProjectForm({ onClose }: { onClose: () => void }) {
  const { addProject } = useApp();
  const [name, setName] = useState("");
  const [key, setKey] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<{ name?: string; key?: string }>({});

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { name?: string; key?: string } = {};
    if (name.trim().length < 2) nextErrors.name = "Enter a project name of at least 2 characters.";
    if (!/^[A-Z]{2,4}$/.test(key.trim())) {
      nextErrors.key = "Use 2 to 4 letters, for example AUR.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    const project = addProject({ name, key, description });
    toast.success(`Project “${project.name}” created`, {
      description: "It now appears in the project switcher.",
    });
    onClose();
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>New project</DialogTitle>
        <DialogDescription>
          Create a project in the {`Atlas`} workspace. You can rename it or change its key later.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="new-project-name">Project name</Label>
          <Input
            id="new-project-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Aurora"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "new-project-name-error" : undefined}
          />
          {errors.name ? (
            <p id="new-project-name-error" className="text-[12px] text-destructive">
              {errors.name}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="new-project-key">Key</Label>
          <Input
            id="new-project-key"
            value={key}
            onChange={(event) => setKey(event.target.value.toUpperCase().replace(/[^A-Z]/g, ""))}
            placeholder="AUR"
            maxLength={4}
            className="w-32 font-mono tracking-wider uppercase"
            aria-invalid={errors.key ? true : undefined}
            aria-describedby={errors.key ? "new-project-key-error" : "new-project-key-hint"}
          />
          {errors.key ? (
            <p id="new-project-key-error" className="text-[12px] text-destructive">
              {errors.key}
            </p>
          ) : (
            <p id="new-project-key-hint" className="text-[12px] text-muted-foreground">
              Used as the item key prefix, for example AUR-12.
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="new-project-description">Description</Label>
          <Textarea
            id="new-project-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="e.g. Customer onboarding workspace"
            rows={3}
          />
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Create project</Button>
        </DialogFooter>
      </form>
    </>
  );
}

/* -------------------------------- App shell ------------------------------- */

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, items } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [newProjectOpen, setNewProjectOpen] = useState(false);

  // ⌘K / Ctrl K opens the command palette from anywhere.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const mainRef = useRef<HTMLElement>(null);
  const firstRoute = useRef(true);

  // On client-side navigation: scroll the new screen to the top and move focus to its heading,
  // so keyboard and screen-reader users start at the new content instead of the old trigger.
  useEffect(() => {
    if (firstRoute.current) {
      firstRoute.current = false;
      return;
    }
    const main = mainRef.current;
    if (!main) return;
    main.scrollTo({ top: 0 });
    const heading = main.querySelector<HTMLElement>("h1");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    } else {
      main.focus({ preventScroll: true });
    }
  }, [pathname]);

  const activeItemType = useMemo<ItemType | null>(() => {
    if (!pathname.startsWith("/items/") || pathname === "/items/new") return null;
    const key = decodeURIComponent(pathname.split("/")[2] ?? "");
    return items.find((item) => item.key === key)?.type ?? null;
  }, [items, pathname]);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  // Most recently updated items for the palette's "Open an item" group.
  const recentItems = useMemo(
    () => [...items].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 7),
    [items],
  );

  const go = (href: string) => {
    setPaletteOpen(false);
    router.push(href);
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Skip to content
      </a>

      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/70 bg-card px-3 sm:gap-3 sm:px-4">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
          aria-haspopup="dialog"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-foreground/75 transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        >
          <Menu aria-hidden className="size-5" />
        </button>

        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="ALM — project home"
        >
          <Image src="/logo.svg" alt="" width={30} height={23} priority />
          <span className="text-[17px] font-semibold tracking-[-0.02em] text-foreground">ALM</span>
        </Link>

        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          aria-label="Go to… — search pages, items and actions"
          aria-haspopup="dialog"
          aria-keyshortcuts="Meta+K Control+K"
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border/70 bg-muted/50 text-[13px] text-muted-foreground transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card sm:ms-3 sm:h-9 sm:w-full sm:max-w-[360px] sm:flex-1 sm:justify-start sm:px-3"
        >
          <Search aria-hidden className="size-4 shrink-0" />
          <span className="hidden truncate sm:inline">Go to…</span>
          <kbd className="ms-auto hidden h-5 shrink-0 items-center rounded border border-border/70 bg-card px-1.5 font-sans text-[10.5px] font-medium text-muted-foreground sm:inline-flex">
            ⌘K
          </kbd>
        </button>

        <div className="ms-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <Link
            href="/admin"
            className="hidden h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-foreground/80 transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring md:inline-flex"
          >
            <ShieldCheck aria-hidden className="size-4 text-muted-foreground" />
            Administration
          </Link>
          <Button
            size="sm"
            className="h-8 px-2 sm:px-3"
            onClick={() => setNewProjectOpen(true)}
            aria-label="New project"
          >
            <Plus aria-hidden className="size-3.5" />
            <span className="hidden sm:inline">New project</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label={`Account menu for ${currentUser.email}`}
              className="ms-0.5 cursor-pointer rounded-full p-0 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <PersonAvatar seed={currentUser.email} size={30} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="flex items-center gap-2.5 py-2">
                <PersonAvatar seed={currentUser.email} size={30} />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-semibold text-foreground">
                    {currentUser.name}
                  </span>
                  <span className="block truncate text-[12px] font-normal text-muted-foreground">
                    {currentUser.email}
                  </span>
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push("/settings")}>
                <Settings aria-hidden className="size-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/admin")}>
                <Building aria-hidden className="size-4" />
                Administration
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push("/wiki")}>
                <BookOpen aria-hidden className="size-4" />
                Documentation
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Desktop sidebar */}
        <aside
          className={cn(
            "hidden shrink-0 border-r border-sidebar-border/60 bg-sidebar text-sidebar-foreground transition-[width] duration-200 ease-out motion-reduce:transition-none lg:flex lg:flex-col",
            collapsed ? "w-[68px]" : "w-[252px]",
          )}
        >
          <SidebarContent
            pathname={pathname}
            activeItemType={activeItemType}
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((value) => !value)}
            onNewProject={() => setNewProjectOpen(true)}
          />
        </aside>

        {/* Main scroll area */}
        <main
          ref={mainRef}
          id="main-content"
          tabIndex={-1}
          className="min-w-0 flex-1 overflow-y-auto bg-background"
        >
          <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen} side="left">
        <SheetContent className="w-[280px] max-w-[86vw] border-0 bg-sidebar p-0 text-sidebar-foreground">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          {mobileOpen ? (
            <SidebarContent
              pathname={pathname}
              activeItemType={activeItemType}
              collapsed={false}
              onNavigate={closeMobile}
              onNewProject={() => setNewProjectOpen(true)}
            />
          ) : null}
        </SheetContent>
      </Sheet>

      {/* Command palette */}
      <CommandDialog
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        title="Go to"
        description="Jump to a page, open an item or run an action."
        className="sm:max-w-xl"
      >
        <Command>
          <CommandInput placeholder="Search pages, items and actions…" />
          <CommandList className="max-h-[min(420px,60vh)]">
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup heading="Pages">
              {ALL_PAGES.map((entry) => (
                <CommandItem
                  key={entry.href}
                  value={`${entry.label} ${entry.href}`}
                  onSelect={() => go(entry.href)}
                >
                  <entry.icon aria-hidden className="size-4 text-muted-foreground" />
                  {entry.label}
                  <CommandShortcut>{entry.href}</CommandShortcut>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Open an item">
              {recentItems.map((item) => {
                const meta = ITEM_TYPE_META[item.type];
                const TypeIcon = meta.icon;
                return (
                  <CommandItem
                    key={item.key}
                    value={`${item.key} ${item.title} ${meta.label}`}
                    onSelect={() => go(`/items/${encodeURIComponent(item.key)}`)}
                  >
                    <TypeIcon aria-hidden className="size-4 text-muted-foreground" />
                    <span className="font-mono text-[12px] text-muted-foreground">{item.key}</span>
                    <span title={item.title} className="truncate">
                      {item.title}
                    </span>
                    <CommandShortcut>{meta.label}</CommandShortcut>
                  </CommandItem>
                );
              })}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Actions">
              <CommandItem
                value="Create a new item task requirement defect test case"
                onSelect={() => go("/items/new")}
              >
                <Plus aria-hidden className="size-4 text-muted-foreground" />
                Create a new item
              </CommandItem>
              <CommandItem
                value="Create a new project"
                onSelect={() => {
                  setPaletteOpen(false);
                  setNewProjectOpen(true);
                }}
              >
                <Building aria-hidden className="size-4 text-muted-foreground" />
                New project…
              </CommandItem>
              <CommandItem value="Toggle light dark theme appearance" onSelect={() => flipTheme()}>
                <span className="flex size-4 items-center justify-center">
                  <Moon aria-hidden className="size-4 text-muted-foreground dark:hidden" />
                  <Sun aria-hidden className="hidden size-4 text-muted-foreground dark:block" />
                </span>
                Toggle light / dark theme
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>

      <NewProjectDialog open={newProjectOpen} onOpenChange={setNewProjectOpen} />
    </div>
  );
}
