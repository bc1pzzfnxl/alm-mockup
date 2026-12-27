"use client";

import { GradientAvatar } from "@outpacelabs/avatars";

import { cn } from "@/components/panelo-ui/lib/utils";

/** Brand palette handed to the avatar generator so every face stays in the ALM family. */
const BRAND_AVATAR_COLORS = ["#4354D2", "#7C88E8", "#2FA58C", "#E8ECF8"];

/**
 * Deterministic gradient avatar drawn from a seed (the member's email).
 * No image is stored and no network request is made.
 */
export function PersonAvatar({
  seed,
  size = 28,
  className,
}: {
  seed: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 overflow-hidden rounded-full ring-1 ring-border/70",
        className,
      )}
    >
      <GradientAvatar seed={seed} size={size} colors={BRAND_AVATAR_COLORS} />
    </span>
  );
}
