"use client";

import { useMemo, useState } from "react";
import { ArrowUpDown, ChevronDown, Download, Plus, Search } from "lucide-react";
import { projects } from "@/data/projects";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { ProjectsTable } from "./projects-table";
import { NewProjectDialog } from "./new-project-dialog";

export function ProjectsView() {
  const [query, setQuery] = useState("");
  const [newOpen, setNewOpen] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) => p.name.toLowerCase().includes(q) || p.client.toLowerCase().includes(q),
    );
  }, [query]);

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
        <div className="flex h-9 w-[270px] items-center gap-2 rounded-md bg-well px-3">
          <Search className="size-[15px] shrink-0 text-ink-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search projects"
            placeholder="Search projects…"
            className="w-full bg-transparent text-[13.5px] text-ink outline-none placeholder:text-ink-muted"
          />
        </div>
        <div className="flex h-9 items-center gap-1.5 rounded-md bg-well px-3">
          <span className="text-[13px] text-ink-2">All statuses</span>
          <ChevronDown className="size-[13px] text-ink-muted" />
        </div>
        <div className="flex h-9 items-center gap-1.5 rounded-md bg-well px-3">
          <span className="text-[13px] text-ink-2">All managers</span>
          <ChevronDown className="size-[13px] text-ink-muted" />
        </div>
        <span className="flex-1" />
        <Button variant="secondary" className="h-9 gap-1.5 px-3 text-[13px]">
          <ArrowUpDown className="size-[13px] text-ink-2" />
          Name A–Z
          <ChevronDown className="size-[13px] text-ink-muted" />
        </Button>
      </div>
      <ProjectsTable projects={visible} />
      <NewProjectDialog open={newOpen} onOpenChange={setNewOpen} />
    </div>
  );
}
