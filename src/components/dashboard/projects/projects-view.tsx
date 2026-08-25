"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDownAZ, ArrowUpAZ, Check, ChevronDown, Download, Loader2, Plus, Search } from "lucide-react";
import type { Project, ProjectStatus } from "@/types";
import { initialsOf, toneFor } from "@/lib/member-display";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toaster";
import { usePermissions } from "@/hooks/use-permissions";
import { FilterSelect } from "@/components/ui/filter-select";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { ProjectsTable } from "./projects-table";
import { NewProjectDialog, type NewProjectPayload } from "./new-project-dialog";

const PROJECT_STATUSES = ["On track", "At risk", "On hold", "Planned"] as const;

type ApiProject = {
  id: string;
  name: string;
  client: string;
  description: string | null;
  status: ProjectStatus;
  startDate: string;
  endDate: string;
  progress: number;
  managerName: string | null;
  members: { memberId: string; name: string }[];
};

function fmtDate(iso: string) {
  return iso
    ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })
    : "—";
}

function toProject(row: ApiProject): Project {
  return {
    id: row.id,
    name: row.name,
    client: row.client,
    fullTitle: `${row.client} — ${row.name}`,
    dates: `${fmtDate(row.startDate)} – ${fmtDate(row.endDate)}`,
    progress: row.progress,
    team: row.members.slice(0, 3).map((m, i) => ({ initials: initialsOf(m.name), tone: toneFor(i) })),
    teamMore: row.members.length > 3 ? `+${row.members.length - 3}` : "",
    status: row.status,
  };
}

export function ProjectsView() {
  const { toast } = useToast();
  const { can } = usePermissions();
  const [projects, setProjects] = useState<Project[]>([]);
  const [managers, setManagers] = useState<string[]>([]);
  const [teamOptions, setTeamOptions] = useState<{ id: string; name: string; role: string }[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | null>(null);
  const [sortKey, setSortKey] = useState<"name" | "status" | "client">("name");
  const [sortAsc, setSortAsc] = useState(true);
  const [newOpen, setNewOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/projects");
      if (!res.ok) return;
      const data = (await res.json()) as { projects: ApiProject[] };
      setProjects(data.projects.map(toProject));
      setManagers([...new Set(data.projects.map((p) => p.managerName).filter(Boolean))] as string[]);

      const teamRes = await fetch("/api/team/members");
      if (teamRes.ok) {
        const teamData = (await teamRes.json()) as { members: { id: string; name: string; role: string }[] };
        setTeamOptions(teamData.members.map((m) => ({ id: m.id, name: m.name, role: m.role })));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Order: create → refresh list → close dialog → delayed toast.
  async function handleCreate(payload: NewProjectPayload) {
    setCreating(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        toast({ variant: "error", title: data.error ?? "Failed to create the project." });
        return false;
      }
      setNewOpen(false);
      await load();
      setTimeout(() => toast({ title: "Project created" }), 250);
      return true;
    } finally {
      setCreating(false);
    }
  }

  const visible = useMemo(() => {
    const filtered = projects.filter((p) => {
      const q = query.trim().toLowerCase();
      if (q && !p.name.toLowerCase().includes(q) && !p.client.toLowerCase().includes(q)) return false;
      if (statusFilter && p.status !== statusFilter) return false;
      return true;
    });
    return [...filtered].sort((a, b) => {
      const cmp = a[sortKey].localeCompare(b[sortKey]);
      return sortAsc ? cmp : -cmp;
    });
  }, [projects, query, statusFilter, sortKey, sortAsc]);

  const sortLabel = sortKey === "name" ? "Name" : sortKey === "status" ? "Status" : "Client";
  const sortIcon = sortAsc ? <ArrowDownAZ className="size-[13px] text-ink-2" /> : <ArrowUpAZ className="size-[13px] text-ink-2" />;

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Projects"
        subtitle="Track projects, their teams, and their timelines."
        actions={
          <>
            <Button variant="secondary" className="h-9 gap-2 px-3.5">
              <Download className="size-4" />
              Export
            </Button>
            {can("projects", "canCreate") && (
              <Button className="h-9 gap-2 px-3.5" onClick={() => setNewOpen(true)}>
                <Plus className="size-4" />
                New Project
              </Button>
            )}
          </>
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex h-9 items-center gap-2 rounded-lg border border-ink/10 bg-well px-3">
          <Search className="size-[15px] shrink-0 text-ink-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search projects"
            placeholder="Search projects…"
            className="w-[200px] bg-transparent text-[13.5px] text-ink outline-none placeholder:text-ink-muted"
          />
        </div>
        <FilterSelect
          label="All statuses"
          value={statusFilter}
          options={PROJECT_STATUSES}
          onSelect={setStatusFilter}
        />
        <span className="flex-1" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex h-9 items-center gap-1.5 rounded-lg border border-ink/10 bg-well px-3 text-[13px] text-ink-2 outline-none transition-colors hover:bg-ink/5 data-[state=open]:bg-ink/5">
              {sortIcon}
              {sortLabel} {sortAsc ? "A–Z" : "Z–A"}
              <ChevronDown className="size-[13px] text-ink-muted" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={4} className="z-50 rounded-md border border-line bg-surface p-1.5 text-ink shadow-2xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95">
            {(["name", "client", "status"] as const).map((key) => {
              const lbl = key === "name" ? "Name" : key === "client" ? "Client" : "Status";
              return (
                <DropdownMenuItem
                  key={key}
                  onSelect={() => {
                    if (sortKey === key) {
                      setSortAsc((s) => !s);
                    } else {
                      setSortKey(key);
                      setSortAsc(true);
                    }
                  }}
                >
                  {lbl} {sortKey === key ? (sortAsc ? "A–Z" : "Z–A") : "A–Z"}
                  {sortKey === key && <Check className="ml-auto size-3.5 text-ink-muted" />}
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="relative">
        <ProjectsTable projects={visible} />
        {loading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2.5 rounded-lg bg-surface/70 backdrop-blur-[2px]">
            <Loader2 className="size-6 animate-spin text-accent-strong" />
            <span className="font-mono text-[11px] uppercase tracking-wide text-ink-2">Loading…</span>
          </div>
        )}
      </div>
      {projects.length === 0 && !loading && <p className="px-1 text-sm text-ink-muted">No projects yet — create one to get started.</p>}
      <NewProjectDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        members={teamOptions}
        creating={creating}
        onCreate={handleCreate}
      />
    </div>
  );
}
