import { cn } from "@/lib/utils";

type Tone = "sage" | "accent" | "danger" | "neutral";

const TONES: Record<Tone, { wrap: string; dot: string; text: string }> = {
  sage: { wrap: "bg-sage-soft", dot: "bg-sage", text: "text-sage" },
  accent: { wrap: "bg-accent-soft", dot: "bg-accent-strong", text: "text-accent-strong" },
  danger: { wrap: "bg-danger-soft", dot: "bg-danger", text: "text-danger" },
  neutral: { wrap: "bg-well", dot: "bg-ink-2", text: "text-ink-muted" },
};

/** Maps a design status string to its pill tone. */
export function statusTone(status: string): Tone {
  switch (status) {
    case "Approved":
    case "Active":
    case "On track":
      return "sage";
    case "Submitted":
    case "Invited":
    case "Planned":
      return "accent";
    case "Suspended":
    case "At risk":
      return "danger";
    default:
      return "neutral"; // Draft, On hold
  }
}

export function StatusPill({ status, tone }: { status: string; tone: Tone }) {
  const t = TONES[tone];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-pill px-2.5 py-1", t.wrap)}>
      <span className={cn("size-1.5 rounded-full", t.dot)} />
      <span className={cn("font-mono text-[11.5px] font-normal", t.text)}>{status}</span>
    </span>
  );
}
