"use client";

import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import type { Project } from "@/types";
import { Avatar } from "@/components/avatar";
import { DataTable } from "@/components/data-table";
import { Progress } from "@/components/progress";
import { StatusPill, statusTone } from "@/components/status-pill";
import { Button } from "@/components/ui/button";

const TIMELINE = "w-[210px] shrink-0";
const TEAM = "w-[150px] shrink-0";
const STATUS = "w-[120px] shrink-0";
const ACTIONS = "w-[88px] shrink-0";

function progressTone(project: Project) {
  if (project.status === "At risk") return "danger";
  if (project.status === "Planned") return "danger";
  return project.progress >= 70 ? "sage" : "accent";
}

export function ProjectsTable({ projects }: { projects: Project[] }) {
  return (
    <DataTable
      headers={[
        { label: "PROJECT", className: "min-w-0 flex-1" },
        { label: "TIMELINE", className: TIMELINE },
        { label: "TEAM", className: TEAM },
        { label: "STATUS", className: STATUS },
        { label: "", className: ACTIONS },
      ]}
      footerRight="3 on track · 1 at risk · 1 on hold"
      rows={projects.map((p) => (
        <div key={p.id} className="flex items-center gap-4 px-5 py-3.5">
          <div className="grid min-w-0 flex-1 gap-0.5">
            <span className="truncate text-sm text-ink">{p.fullTitle}</span>
            <span className="truncate font-mono text-[12.5px] text-ink-muted">{p.client}</span>
          </div>
          <div className={`${TIMELINE} grid gap-1.5`}>
            <span className="font-mono text-xs text-ink-2">{p.dates}</span>
            <div className="flex items-center gap-2">
              <Progress pct={p.progress} tone={progressTone(p)} />
              <span className="font-mono text-[11px] text-ink-muted">{p.progress}%</span>
            </div>
          </div>
          <div className={`${TEAM} flex items-center gap-1`}>
            {p.team.slice(0, 3).map((m) => (
              <Avatar key={m.initials + m.tone} initials={m.initials} tone={m.tone} size={26} />
            ))}
            {(() => {
              const extra = p.team.length - 3;
              const more = extra > 0 ? `+${extra}` : p.teamMore;
              return more ? (
                <span className="pl-1 font-mono text-[11.5px] text-ink-muted">{more}</span>
              ) : null;
            })()}
          </div>
          <div className={STATUS}>
            <StatusPill status={p.status} tone={statusTone(p.status)} />
          </div>
          <div className={`${ACTIONS} flex items-center justify-end gap-1`}>
            <Button
              variant="ghost"
              size="icon"
              className="size-[30px] text-ink-muted hover:bg-well hover:text-ink"
              aria-label={`Open ${p.name}`}
              asChild
            >
              <Link href={`/projects/${p.id}`}>
                <Pencil className="size-[15px]" />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" className="size-[30px] text-ink-muted hover:bg-well hover:text-danger" aria-label="Delete project">
              <Trash2 className="size-[15px]" />
            </Button>
          </div>
        </div>
      ))}
    />
  );
}
