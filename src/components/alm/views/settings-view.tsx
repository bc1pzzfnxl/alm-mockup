"use client";

import { Moon, Sun } from "@keyline-icons/react";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { Button } from "@/components/panelo-ui/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/panelo-ui/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/components/panelo-ui/lib/utils";
import { useApp } from "@/components/alm/app-provider";
import { PageHeader } from "@/components/alm/page-header";
import { Panel } from "@/components/alm/ui";

type Theme = "light" | "dark";

const LANDING_PAGES = [
  { value: "/", label: "Project home" },
  { value: "/board", label: "Board" },
  { value: "/backlog", label: "Backlog" },
];

const ITEM_TYPE_OPTIONS = [
  { value: "task", label: "Task" },
  { value: "requirement", label: "Requirement" },
  { value: "defect", label: "Defect" },
  { value: "test-case", label: "Test case" },
];

const DEFAULT_LANDING = "/";
const DEFAULT_ITEM_TYPE = "task";

const THEME_KEY = "panelo:theme";

const subscribeTheme = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
};

const readTheme = (): Theme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

/** Applies the theme the same way the app's theme toggle does: html class, color scheme, storage. */
function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Private mode: the preference still applies for this visit.
  }
}

/** Settings: appearance, notifications and project defaults kept in memory (theme in localStorage). */
export function SettingsView() {
  const { project } = useApp();
  // Reads the theme from <html> and follows the app's theme toggle; the server snapshot is "light".
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "light" as Theme);

  const [emailDigest, setEmailDigest] = useState(true);
  const [signOffRequests, setSignOffRequests] = useState(true);
  const [mentionAlerts, setMentionAlerts] = useState(false);
  const [landing, setLanding] = useState(DEFAULT_LANDING);
  const [itemType, setItemType] = useState(DEFAULT_ITEM_TYPE);

  const landingLabel = LANDING_PAGES.find((page) => page.value === landing)?.label ?? landing;
  const itemTypeLabel =
    ITEM_TYPE_OPTIONS.find((option) => option.value === itemType)?.label ?? itemType;

  const save = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast.success("Preferences saved");
  };

  const resetAll = () => {
    setEmailDigest(true);
    setSignOffRequests(true);
    setMentionAlerts(false);
    setLanding(DEFAULT_LANDING);
    setItemType(DEFAULT_ITEM_TYPE);
    applyTheme("light");
    toast("Preferences reset to defaults");
  };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        eyebrow="Account"
        title="Settings"
        description={`Preferences for how ${project.name} looks and notifies you.`}
      />

      <form onSubmit={save} noValidate className="flex max-w-3xl flex-col gap-5">
        <Panel className="p-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Appearance</h2>
          <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
            Choose the theme that is easiest on your eyes.
          </p>

          <fieldset className="mt-4">
            <legend className="text-[13px] leading-none font-medium select-none">Theme</legend>
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {(["light", "dark"] as const).map((option) => {
                const checked = theme === option;
                const Icon = option === "light" ? Sun : Moon;
                return (
                  <label
                    key={option}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors outline-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-1 has-[:focus-visible]:ring-offset-card",
                      checked
                        ? "border-primary/60 bg-primary/8"
                        : "border-border bg-card hover:bg-muted/60",
                    )}
                  >
                    <input
                      type="radio"
                      name="settings-theme"
                      value={option}
                      checked={checked}
                      onChange={() => applyTheme(option)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden
                      className={cn(
                        "grid size-8 shrink-0 place-items-center rounded-lg",
                        checked ? "bg-primary/12 text-alm-blue" : "bg-muted text-muted-foreground",
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13px] leading-5 font-medium text-foreground">
                        {option === "light" ? "Light" : "Dark"}
                      </span>
                      <span className="block text-[12px] leading-4 text-muted-foreground">
                        {option === "light"
                          ? "Cool canvas, white cards"
                          : "Deep navy canvas, dark cards"}
                      </span>
                    </span>
                    {checked ? (
                      <span aria-hidden className="size-2 shrink-0 rounded-full bg-primary" />
                    ) : null}
                  </label>
                );
              })}
            </div>
            <p className="mt-2 text-[12px] leading-4 text-muted-foreground">
              The ALM palette (navy sidebar, indigo accent) is fixed for this project.
            </p>
          </fieldset>
        </Panel>

        <Panel className="p-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Notifications</h2>
          <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
            Choose what {project.name} tells you about.
          </p>

          <div className="mt-4 flex flex-col divide-y divide-border/60">
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 py-3 first:pt-0">
              <div className="min-w-0 flex-1 basis-[220px]">
                <Label
                  id="notify-digest-label"
                  htmlFor="notify-digest"
                  className="text-[13px] font-medium text-foreground"
                >
                  Email digest
                </Label>
                <p
                  id="notify-digest-hint"
                  className="mt-1 text-[12.5px] leading-4 text-muted-foreground"
                >
                  A daily summary of changes in {project.name}
                </p>
              </div>
              <Switch
                id="notify-digest"
                checked={emailDigest}
                onCheckedChange={setEmailDigest}
                aria-labelledby="notify-digest-label"
                aria-describedby="notify-digest-hint"
              />
            </div>

            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 py-3">
              <div className="min-w-0 flex-1 basis-[220px]">
                <Label
                  id="notify-signoff-label"
                  htmlFor="notify-signoff"
                  className="text-[13px] font-medium text-foreground"
                >
                  Sign-off requests
                </Label>
                <p
                  id="notify-signoff-hint"
                  className="mt-1 text-[12.5px] leading-4 text-muted-foreground"
                >
                  Notify me when a change needs my review
                </p>
              </div>
              <Switch
                id="notify-signoff"
                checked={signOffRequests}
                onCheckedChange={setSignOffRequests}
                aria-labelledby="notify-signoff-label"
                aria-describedby="notify-signoff-hint"
              />
            </div>

            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 py-3 last:pb-0">
              <div className="min-w-0 flex-1 basis-[220px]">
                <Label
                  id="notify-mentions-label"
                  htmlFor="notify-mentions"
                  className="text-[13px] font-medium text-foreground"
                >
                  Mention alerts
                </Label>
                <p
                  id="notify-mentions-hint"
                  className="mt-1 text-[12.5px] leading-4 text-muted-foreground"
                >
                  When a teammate mentions me in a comment
                </p>
              </div>
              <Switch
                id="notify-mentions"
                checked={mentionAlerts}
                onCheckedChange={setMentionAlerts}
                aria-labelledby="notify-mentions-label"
                aria-describedby="notify-mentions-hint"
              />
            </div>
          </div>
        </Panel>

        <Panel className="p-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Project defaults</h2>
          <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
            Where {project.name} opens and which item type new items start as.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="settings-landing">Default landing page</Label>
              <Select value={landing} onValueChange={(value) => value && setLanding(value)}>
                <SelectTrigger id="settings-landing">
                  <SelectValue>{landingLabel}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {LANDING_PAGES.map((page) => (
                    <SelectItem key={page.value} value={page.value}>
                      {page.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="settings-item-type">Default item type</Label>
              <Select value={itemType} onValueChange={(value) => value && setItemType(value)}>
                <SelectTrigger id="settings-item-type">
                  <SelectValue>{itemTypeLabel}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {ITEM_TYPE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </Panel>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit">Save changes</Button>
          <Button type="button" variant="outline" onClick={resetAll}>
            Reset to defaults
          </Button>
        </div>
      </form>
    </div>
  );
}
