import Link from "next/link";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "team", label: "Team" },
  { id: "tasks", label: "Tasks" },
  { id: "documents", label: "Documents" },
  { id: "approvals", label: "Approvals" },
];

export function ProjectTabs({ projectId, tab }: { projectId: string; tab: string }) {
  return (
    <div className="flex items-center gap-1.5">
      {TABS.map((t) => {
        const active = tab === t.id;
        return (
          <Link
            key={t.id}
            href={`/projects/${projectId}?tab=${t.id}`}
            className={cn(
              "rounded-pill px-3.5 py-1.5 text-[13.5px]",
              active
                ? "bg-accent-soft font-medium text-accent-strong"
                : "font-normal text-ink-2 hover:text-ink",
            )}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
