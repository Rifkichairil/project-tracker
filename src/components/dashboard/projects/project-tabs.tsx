import Link from "next/link";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "team", label: "Team" },
  { id: "tasks", label: "Tasks", count: "9" },
  { id: "approvals", label: "Approvals" },
];

export function ProjectTabs({ projectId, tab }: { projectId: string; tab: string }) {
  return (
    <div className="flex items-center gap-1 border-b border-line">
      {TABS.map((t) => {
        const active = tab === t.id;
        return (
          <Link
            key={t.id}
            href={`/projects/${projectId}?tab=${t.id}`}
            className={cn(
              "flex items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-[13.5px]",
              active
                ? "border-accent-strong bg-accent-soft/60 text-accent-strong"
                : "border-transparent text-ink-2 hover:text-ink",
            )}
          >
            {t.label}
            {t.count && (
              <span className="flex size-[18px] items-center justify-center rounded-full bg-accent-strong font-mono text-[10px] text-on-accent">
                {t.count}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
