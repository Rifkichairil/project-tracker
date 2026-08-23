"use client";

import { useState } from "react";
import { ChevronDown, Users } from "lucide-react";
import type { ColumnId, Task, TaskDetail } from "@/types";
import { Avatar } from "@/components/avatar";
import { cn } from "@/lib/utils";
import { TaskDetailDialog } from "./task-detail-dialog";
import { EditTaskDialog } from "./edit-task-dialog";

export const COLUMNS: { id: ColumnId; name: string }[] = [
  { id: "backlog", name: "Backlog" },
  { id: "todo", name: "To do" },
  { id: "in-progress", name: "In progress" },
  { id: "done", name: "Done" },
];

const PRIO: Record<Task["priority"], string> = {
  High: "bg-danger-soft text-danger",
  Medium: "bg-well text-ink-2",
  Low: "bg-sage-soft text-sage",
};

function TaskCard({ task, onOpen }: { task: Task; onOpen: (task: Task) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(task)}
      className="grid gap-3 rounded-lg bg-surface p-4 text-left ring-1 ring-line transition-shadow hover:ring-accent-strong/40"
    >
      <p className="text-[13px] leading-snug text-ink">{task.title}</p>
      <div className="flex items-center justify-between">
        <span className={cn("rounded-pill px-2 py-0.5 text-[9.5px] font-medium", PRIO[task.priority])}>{task.priority}</span>
        <span className="font-mono text-[10.5px] text-ink-muted">{task.due}</span>
      </div>
      <div className="h-px w-full bg-line" />
      <div className="flex items-center gap-2">
        <Avatar initials={task.picRef.initials} tone={task.picRef.tone} size={20} />
        <span className="text-[11.5px] text-ink">{task.pic}</span>
        <span className="rounded-pill bg-well px-1.5 py-0.5 font-mono text-[8.5px] uppercase text-ink-muted">PIC</span>
        <span className="flex-1" />
        <Users className="size-3 text-ink-2" />
        <span className="font-mono text-[10.5px] text-ink-2">{task.teamSize} members</span>
      </div>
    </button>
  );
}

export function TaskBoard({
  tasks,
  taskDetails = {},
  members = [],
  extraDetails,
  onTasksChange,
}: {
  tasks: Task[];
  taskDetails?: Record<string, TaskDetail>;
  members?: { id: string; name: string; role: string }[];
  extraDetails?: Record<string, TaskDetail>;
  onTasksChange?: (tasks: Task[]) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [overrides, setOverrides] = useState<Record<string, TaskDetail>>({});
  const allDetails = { ...taskDetails, ...extraDetails, ...overrides };
  return (
    <>
      <div className="grid grid-cols-4 items-start gap-4">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.column === col.id);
          return (
            <div key={col.id} className="grid content-start gap-2 rounded-lg bg-surface p-3">
              <div className="flex items-center gap-2 px-1 py-1">
                <span className="text-[13.5px] font-medium text-ink">{col.name}</span>
                <span className="flex size-5 items-center justify-center rounded-full bg-well font-mono text-[10.5px] text-ink-2">
                  {colTasks.length}
                </span>
                <span className="flex-1" />
                <ChevronDown className="size-[13px] text-ink-muted" />
              </div>
              {colTasks.map((t) => (
                <TaskCard key={t.id} task={t} onOpen={(t) => setSelectedId(t.id)} />
              ))}
            </div>
          );
        })}
      </div>
      <TaskDetailDialog
        open={selectedId !== null}
        onOpenChange={(open) => !open && setSelectedId(null)}
        task={selectedId ? allDetails[selectedId] ?? null : null}
        onEdit={() => {
          setEditId(selectedId);
          setEditing(true);
        }}
      />
      <EditTaskDialog
        open={editing}
        onOpenChange={(open) => {
          setEditing(open);
          if (!open) setSelectedId(editId); // reopen detail after edit closes
        }}
        members={members}
        task={editId ? allDetails[editId] ?? null : null}
        onSave={(updated) => {
          if (!editId) return;
          setOverrides((prev) => ({ ...prev, [editId]: updated }));
          onTasksChange?.(
            tasks.map((t) =>
              t.id === editId
                ? { ...t, ...pickCardFields(updated) }
                : t,
            ),
          );
        }}
      />
    </>
  );
}

/** Card fields that can change from an edit — detail-only fields are dropped. */
function pickCardFields(t: TaskDetail): Omit<Task, "id"> {
  return {
    title: t.title,
    priority: t.priority,
    due: t.due,
    pic: t.team.find((m) => m.isPic)?.name ?? t.pic,
    picRef: t.team.find((m) => m.isPic)?.ref ?? t.picRef,
    teamSize: t.team.filter((m) => m.selected).length,
    column: t.column,
  };
}
