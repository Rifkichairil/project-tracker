"use client";

import { useMemo, useState } from "react";
import { ArrowDownAZ, ArrowUpAZ, Check, ChevronDown, Download, Plus, Search } from "lucide-react";
import { projects as initialProjects, projectDetails } from "@/data/projects";
import { PageHeader } from "@/components/page-header";
import type { Project } from "@/types";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { ProjectsTable } from "./projects-table";
import { NewProjectDialog } from "./new-project-dialog";
import type { ProjectStatus } from "@/types";

const PROJECT_STATUSES = ["On track", "At risk", "On hold", "Planned"] as const;
const MANAGERS = [...new Set(Object.values(projectDetails).map((d) => d.manager))];

export function ProjectsView() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | null>(null);
  const [managerFilter, setManagerFilter] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<"name" | "status" | "client">("name");
  const [sortAsc, setSortAsc] = useState(true);
  const [projectList, setProjectList] = useState<Project[]>(initialProjects);
  const [newOpen, setNewOpen] = useState(false);

  const visible = useMemo(() => {
    const filtered = projectList.filter((p) => {
      const q = query.trim().toLowerCase();
      if (q && !p.name.toLowerCase().includes(q) && !p.client.toLowerCase().includes(q)) return false;
      if (statusFilter && p.status !== statusFilter) return false;
      if (managerFilter && projectDetails[p.id]?.manager !== managerFilter) return false;
      return true;
    });
    return [...filtered].sort((a, b) => {
      const cmp = a[sortKey].localeCompare(b[sortKey]);
      return sortAsc ? cmp : -cmp;
    });
  }, [projectList, query, statusFilter, managerFilter, sortKey, sortAsc]);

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
            <Button className="h-9 gap-2 px-3.5" onClick={() => setNewOpen(true)}>
              <Plus className="size-4" />
              New Project
            </Button>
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
        <FilterSelect
          label="All managers"
          value={managerFilter}
          options={MANAGERS}
          onSelect={setManagerFilter}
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
          <DropdownMenuContent align="end" sideOffset={4}>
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
      <ProjectsTable projects={visible} />
      <NewProjectDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        onAdd={(project) => {
          setProjectList((prev) => [project, ...prev]);
          setNewOpen(false);
        }}
      />
    </div>
  );
}

function FilterSelect<T extends string>({
  label,
  value,
  options,
  onSelect,
}: {
  label: string;
  value: T | null;
  options: readonly T[] | string[];
  onSelect: (v: T | null) => void;
}) {
  const display = value ?? label;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex h-9 items-center gap-1.5 rounded-lg border border-ink/10 bg-well px-3 text-[13px] text-ink-2 outline-none transition-colors hover:bg-ink/5 data-[state=open]:bg-ink/5">
          {display}
          <ChevronDown className="size-[13px] text-ink-muted" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={4}>
        <DropdownMenuItem onSelect={() => onSelect(null)}>
          {label}
          {value === null && <Check className="ml-auto size-3.5 text-ink-muted" />}
        </DropdownMenuItem>
        {options.map((opt) => (
          <DropdownMenuItem key={opt} onSelect={() => onSelect(opt as T)}>
            {opt}
            {value === opt && <Check className="ml-auto size-3.5 text-ink-muted" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
