import type { AvatarTone } from "@/types";
import { cn } from "@/lib/utils";

const TONES: Record<AvatarTone, string> = {
  accent: "bg-accent-soft text-accent-strong",
  sage: "bg-sage-soft text-sage",
  slate: "bg-tone-slate text-tone-slate-ink",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-tone-neutral text-tone-neutral-ink",
};

export function Avatar({
  initials,
  tone,
  size = 34,
  className,
}: {
  initials: string;
  tone: AvatarTone;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-medium",
        TONES[tone],
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.36) }}
    >
      {initials}
    </span>
  );
}
