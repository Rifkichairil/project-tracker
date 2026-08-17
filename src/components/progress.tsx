import { cn } from "@/lib/utils";

const FILL = {
  accent: "bg-accent-strong",
  sage: "bg-sage",
  danger: "bg-danger",
};

export function Progress({
  pct,
  tone = "accent",
  className,
}: {
  pct: number;
  tone?: "accent" | "sage" | "danger";
  className?: string;
}) {
  return (
    <div className={cn("h-1.5 w-[80px] overflow-hidden rounded-pill bg-well", className)}>
      <div className={cn("h-full rounded-pill", FILL[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}
