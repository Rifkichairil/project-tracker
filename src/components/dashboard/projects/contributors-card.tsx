import { Plus } from "lucide-react";
import type { Contributor } from "@/types";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";

export function ContributorsCard({ contributors }: { contributors: Contributor[] }) {
  return (
    <div className="grid content-start gap-4 rounded-lg bg-surface p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-2">
          <h3 className="text-[15px] font-medium text-ink">Contributors</h3>
          <span className="font-mono text-xs text-ink-muted">5</span>
        </div>
        <Button variant="secondary" className="h-7 gap-1.5 px-2.5 text-[13px] text-accent-strong">
          <Plus className="size-4" />
          Add Member
        </Button>
      </div>
      <div className="grid gap-1">
        {contributors.map((c) => (
          <div key={c.name} className="flex items-center gap-3 py-1.5">
            <Avatar initials={c.initials} tone={c.tone} size={26} />
            <div className="grid min-w-0 flex-1">
              <span className="truncate text-sm text-ink">{c.name}</span>
              <span className="truncate font-mono text-[11px] text-ink-muted">{c.role}</span>
            </div>
            <span className="font-mono text-xs text-ink-2">{c.hours}</span>
          </div>
        ))}
      </div>
      <button type="button" className="justify-self-start text-[13px] text-accent-strong hover:underline">
        +2 more members
      </button>
    </div>
  );
}
