import type { AvatarTone } from "@/types";

/** "Ada Monroe" → "AM" */
export function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/** ISO timestamp → "Today" / "Yesterday" / "3 days ago" / "2 weeks ago" / "—" */
export function lastActiveLabel(iso: string | null) {
  if (!iso) return "—";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  return `${Math.floor(days / 7)} weeks ago`;
}

const TONES: AvatarTone[] = ["accent", "sage", "slate", "danger", "neutral"];

/** Deterministic avatar tone for list positions. */
export function toneFor(index: number): AvatarTone {
  return TONES[index % TONES.length];
}
