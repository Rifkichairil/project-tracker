"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import type { Contributor } from "@/types";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";

const COLLAPSED_COUNT = 3;

export function ContributorsCard({
  contributors,
  onAddMembers,
}: {
  contributors: Contributor[];
  onAddMembers?: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? contributors : contributors.slice(0, COLLAPSED_COUNT);
  const hidden = contributors.length - COLLAPSED_COUNT;

  return (
    <div className="grid content-start gap-2 rounded-lg bg-surface p-5">
      <div className="flex items-center gap-2 pb-3">
        <h3 className="text-[15px] font-semibold text-ink">Contributors</h3>
        <span className="font-mono text-xs text-ink-muted">{contributors.length}</span>
        <span className="flex-1" />
        <Button className="h-8 gap-1.5 px-3" onClick={onAddMembers}>
          <UserPlus className="size-4" />
          Add member
        </Button>
      </div>
      {visible.map((c) => (
        <div key={c.name} className="flex items-center gap-2.5 border-b border-line px-0 py-2.5 last:border-b-0">
          <Avatar initials={c.initials} tone={c.tone} size={26} />
          <span className="text-sm text-ink">{c.name}</span>
          <span className="font-mono text-[11px] text-ink-muted">{c.role}</span>
          <span className="flex-1" />
          <span className="font-mono text-xs text-ink-2">{c.hours}</span>
        </div>
      ))}
      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="justify-self-start pt-2 text-[13px] text-accent-strong hover:underline"
        >
          {expanded ? "Show less" : `+${hidden} more contributor${hidden === 1 ? "" : "s"}`}
        </button>
      )}
    </div>
  );
}
