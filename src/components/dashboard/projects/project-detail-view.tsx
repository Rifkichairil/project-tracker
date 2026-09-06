"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Pencil, Plus } from "lucide-react";
import type { ApprovalHistoryEntry, Contributor, Milestone, ProjectDocument, ProjectDetail, Task, TaskDetail } from "@/types";
import { Avatar } from "@/components/avatar";
import { Progress } from "@/components/progress";
import { StatusPill, statusTone } from "@/components/status-pill";
import { Timeline } from "@/components/timeline";
import { Button } from "@/components/ui/button";
import { Modal, ModalFooter, ModalHeader } from "@/components/modal";
import { ProjectTabs } from "./project-tabs";
import { AddProjectMembersDialog } from "./add-project-members-dialog";
import { ContributorsCard } from "./contributors-card";
import { ManageContributorsDialog } from "./manage-contributors-dialog";
import { ApprovalsCard } from "./approvals-card";
import { TaskBoard } from "@/components/dashboard/tasks/task-board";
import { NewTaskDialog } from "@/components/dashboard/tasks/new-task-dialog";
import { useToast } from "@/components/ui/toaster";
import { DocumentsTab } from "./documents-tab";

export function ProjectDetailView({
  project,
  tasks,
  taskDetails,
  members,
  approvalHistory = [],
  documents = [],
  tab,
}: {
  project: ProjectDetail;
  tasks: Task[];
  taskDetails: Record<string, TaskDetail>;
  members: { id: string; name: string; role: string }[];
  approvalHistory?: ApprovalHistoryEntry[];
  documents?: ProjectDocument[];
  tab: string;
}) {
  const [addOpen, setAddOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const contributors = project.contributors;
  const router = useRouter();
  const { toast } = useToast();

  // PATCH the full contributor id set, then reload server data so the DB is
  // the source of truth. Returns false on failure (dialog closes either way;
  // the error surfaces as a toast).
  const updateMembers = async (nextIds: string[]) => {
    const res = await fetch(`/api/projects/${project.id}/members`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ memberIds: nextIds }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({})) as { error?: string };
      toast({ variant: "error", title: j.error ?? "Failed to update team." });
      return false;
    }
    router.refresh();
    setTimeout(() => toast({ title: "Team updated" }), 250);
    return true;
  };
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [milestones, setMilestones] = useState<Milestone[]>(project.milestones);
  const [pendingTarget, setPendingTarget] = useState<Milestone | null>(null);
  const [moveBusy, setMoveBusy] = useState(false);

  const currentIndex = milestones.findIndex((m) => m.state === "current");

  // "Mark complete" advances to the next stage (lockstep); clicking a stage jumps.
  const setCurrent = async (target: Milestone) => {
    setMoveBusy(true);
    try {
      const res = await fetch(`/api/projects/${project.id}/milestones/${target.id}`, {
        method: "PATCH",
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        alert(j.error ?? "Failed to update milestone");
        return;
      }
      setMilestones((prev) => {
        const targetIdx = prev.findIndex((m) => m.id === target.id);
        let currentSeen = false;
        return prev.map((m, i) => {
          const isDone = i < targetIdx;
          if (isDone) return { ...m, state: "done" as const };
          const state = currentSeen ? "upcoming" : ("current" as Milestone["state"]);
          currentSeen = true;
          return { ...m, state };
        });
      });
    } finally {
      setMoveBusy(false);
      setPendingTarget(null);
    }
  };

  // Task mutations hit the DB then revalidate; a refresh replaces the mocked
  // tab state, so flipped optimistic cards never linger.
  const saveTask = async (updated: TaskDetail) => {
    const res = await fetch(`/api/projects/${project.id}/tasks/${updated.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: updated.title,
        description: updated.description,
        priority: updated.priority,
        column: updated.column,
        dueDate: isoOf(updated.dueFull),
        picId: updated.team.find((m) => m.isPic)?.name
          ? (members.find((m) => m.name === updated.team.find((x) => x.isPic)?.name)?.id ?? undefined)
          : undefined,
        teamIds: updated.team
          .filter((m) => m.selected && !m.isPic)
          .map((m) => members.find((x) => x.name === m.name)?.id ?? "")
          .filter(Boolean),
      }),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast({ variant: "error", title: j.error ?? "Failed to update task" });
      return false;
    }
    router.refresh();
    setTimeout(() => toast({ title: "Task updated" }), 250);
    return true;
  };

  const deleteTask = async (taskId: string) => {
    const res = await fetch(`/api/projects/${project.id}/tasks/${taskId}`, {
      method: "DELETE",
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast({ variant: "error", title: j.error ?? "Failed to delete task" });
      return false;
    }
    router.refresh();
    setTimeout(() => toast({ title: "Task deleted" }), 250);
    return true;
  };

  // Post a task comment; the server resolves @Name mentions → in-app +
  // email notifications. On success the dialog appends optimistically, then a
  // refresh keeps the server's copy authoritative.
  const addComment = async (taskId: string, text: string) => {
    const res = await fetch(`/api/projects/${project.id}/tasks/${taskId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast({ variant: "error", title: (j as { error?: string }).error ?? "Failed to post comment" });
      return false;
    }
    return true;
  };

  const reorderTasks = async (column: string, taskIds: string[]) => {
    const res = await fetch(`/api/projects/${project.id}/tasks/reorder`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ column, taskIds }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      toast({ variant: "error", title: j.error ?? "Failed to reorder tasks" });
      return false;
    }
    setTimeout(() => toast({ title: "Task order saved" }), 250);
    router.refresh();
    return true;
  };

  const moveTask = async (taskId: string, column: string) => {
    const res = await fetch(`/api/projects/${project.id}/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ column }),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast({
        variant: "error",
        title: j.error ?? "Failed to move task",
        description: column === "done" ? "Task stays in its current column." : undefined,
      });
      return false;
    }
    router.refresh();
    setTimeout(
      () => toast({ title: column === "done" ? "Task moved to Done" : "Task moved" }),
      250,
    );
    return true;
  };

  return (
    <div className="grid gap-5">
      <div className="flex items-center gap-2 text-[13.5px]">
        <Link href="/projects" className="text-ink-2 hover:text-ink">Projects</Link>
        <ArrowRight className="size-[13px] text-ink-muted" />
        <span className="font-medium text-ink">{project.name}</span>
      </div>
      <div className="flex items-start justify-between gap-6">
        <div className="grid gap-1">
          <div className="flex items-center gap-2.5">
            <h1 className="font-heading text-[32px] font-semibold leading-tight text-ink">{project.name}</h1>
            <StatusPill status={project.status} tone={statusTone(project.status)} />
          </div>
          <p className="text-sm text-ink-2">{project.description}</p>
        </div>
        <Button variant="secondary" className="h-8 gap-1.5 px-3">
          <Pencil className="size-4" />
          Edit
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-x-10 gap-y-4 rounded-lg bg-surface px-5 py-3.5">
        <Meta label="Client" value={project.client} />
        <Meta label="Project manager" value={project.manager} extra="Approves time sheets" />
        <Meta label="Deadline" value={project.deadline} extra={project.weeksLeft} />
        <span className="flex-1" />
        <div className="flex items-center gap-1.5">
          {contributors.slice(0, 3).map((m) => (
            <Avatar key={m.initials + m.tone} initials={m.initials} tone={m.tone} size={28} />
          ))}
          <span className="pl-1 font-mono text-[11.5px] text-ink-muted">
            {contributors.length > 3
              ? `+${contributors.length - 3} · ${contributors.length} members`
              : `${contributors.length} member${contributors.length === 1 ? "" : "s"}`}
          </span>
        </div>
        <div className="grid w-[220px] gap-1.5">
          <div className="flex items-center gap-3">
            <Progress pct={project.progress} className="h-2 w-[120px]" />
            <span className="text-[13px] font-medium text-ink">{project.progress}% complete</span>
          </div>
          <span className="pl-[132px] font-mono text-[10.5px] text-ink-muted">
            {project.tasksDone} of {project.tasksTotal} tasks
          </span>
        </div>
      </div>
      <ProjectTabs projectId={project.id} tab={tab} />
      {tab === "overview" && (
        <>
          <div className="grid gap-3 rounded-lg bg-surface p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[15px] font-semibold text-ink">Timeline</h3>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-ink-muted">{project.range}</span>
                {currentIndex >= 0 && currentIndex < milestones.length - 1 && (
                  <Button
                    size="sm"
                    disabled={moveBusy}
                    onClick={() => setPendingTarget(milestones[currentIndex + 1])}
                  >
                    Mark complete
                  </Button>
                )}
              </div>
            </div>
            <Timeline milestones={milestones} onSelect={(id) => {
              const m = milestones.find((x) => x.id === id);
              if (m) setPendingTarget(m);
            }} disabled={moveBusy} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <ContributorsCard
              contributors={contributors}
              onManage={() => setManageOpen(true)}
              onAddMembers={() => setAddOpen(true)}
            />
            <ApprovalsCard
              status={project.approvalsStatus}
              chain={project.approvalChain.map((s) => s.name)}
              roles={project.approvalRoles}
              current={project.approvalCurrent}
              requests={project.approvalRequests}
            />
          </div>
        </>
      )}
      {tab === "team" && <ContributorsCard
              contributors={contributors}
              onManage={() => setManageOpen(true)}
              onAddMembers={() => setAddOpen(true)}
            />}
      {tab === "tasks" && (
        <>
          <div className="flex items-center justify-between">
            <div className="grid gap-1">
              <h2 className="font-heading text-[22px] font-semibold text-ink">Task board</h2>
              <p className="text-[13px] text-ink-2">
                PIC (person in charge) and team size per card — drag between columns to update progress.
              </p>
            </div>
            <Button className="h-9 gap-2 px-3.5" onClick={() => setNewTaskOpen(true)}>
              <Plus className="size-4" />
              New Task
            </Button>
          </div>
          <TaskBoard
            key={tasks.map((t) => t.id).join("|")}
            tasks={tasks}
            taskDetails={taskDetails}
            members={members}
            onSaveTask={saveTask}
            onDeleteTask={deleteTask}
            onMoveTask={moveTask}
            onReorder={reorderTasks}
            onAddComment={addComment}
          />
        </>
      )}
      {tab === "documents" && (
        <DocumentsTab projectId={project.id} initialDocs={documents} />
      )}
      {tab === "approvals" && (
        <ApprovalsCard
          projectId={project.id}
          status={project.approvalsStatus}
          chain={project.approvalChain.map((s) => s.name)}
          roles={project.approvalRoles}
          current={project.approvalCurrent}
          requests={project.approvalRequests}
          history={approvalHistory}
        />
      )}
      <AddProjectMembersDialog
        existing={contributors}
        open={addOpen}
        onOpenChange={setAddOpen}
        onConfirm={(added, removed) => {
          const currentIds = new Set(members.map((m) => m.id));
          const nextIds = [
            ...members.filter((m) => !removed.includes(m.name)).map((m) => m.id),
            ...added.filter((m) => !currentIds.has(m.id)).map((m) => m.id),
          ].filter(Boolean);
          return updateMembers(nextIds);
        }}
      />
      <ManageContributorsDialog
        contributors={contributors}
        open={manageOpen}
        onOpenChange={setManageOpen}
        onRemove={(names) =>
          updateMembers(
            members.filter((m) => !names.includes(m.name)).map((m) => m.id),
          )
        }
        onAddMembers={() => {
          setManageOpen(false);
          setAddOpen(true);
        }}
      />
      <NewTaskDialog
        open={newTaskOpen}
        onOpenChange={setNewTaskOpen}
        members={members}
        onCreate={async (_task, _detail, input) => {
          const res = await fetch(`/api/projects/${project.id}/tasks`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(input),
          });
          const j = await res.json().catch(() => ({}));
          if (!res.ok) {
            toast({ variant: "error", title: j.error ?? "Failed to create task" });
            return false;
          }
          router.refresh();
          // Delayed so the toast lands after the modal's closing animation.
          setTimeout(() => toast({ title: "Task created" }), 250);
          return true;
        }}
      />
      <Modal open={pendingTarget !== null} onOpenChange={(open) => !open && setPendingTarget(null)}>
        <ModalHeader title="Update timeline" onClose={() => setPendingTarget(null)} />
        <div className="grid gap-1 px-6 pb-6 text-sm text-ink-2">
          <p>
            Set the current stage to{" "}
            <span className="font-medium text-ink">{pendingTarget?.name}</span>?
          </p>
          <p className="text-[13px]">
            Stages before it will be marked done; anything after stays open.
          </p>
        </div>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setPendingTarget(null)} disabled={moveBusy}>
            Cancel
          </Button>
          <Button onClick={() => pendingTarget && setCurrent(pendingTarget)} disabled={moveBusy || !pendingTarget}>
            Set this stage
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}

/** Display "Dec 2, 2024" → ISO "2024-12-02" for the DB date column; "" when unparseable. */
function isoOf(display: string): string | null {
  const d = new Date(display);
  return Number.isNaN(d.getTime())
    ? null
    : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function Meta({ label, value, extra }: { label: string; value: string; extra?: string }) {
  return (
    <div className="grid gap-0.5">
      <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-muted">{label}</span>
      <span className="text-sm font-medium text-ink">{value}</span>
      {extra && <span className="text-xs text-ink-2">{extra}</span>}
    </div>
  );
}
