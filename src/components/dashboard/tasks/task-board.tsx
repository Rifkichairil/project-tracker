"use client";

import { useRef, useState } from "react";
import { ChevronDown, Users } from "lucide-react";
import type { ColumnId, Task, TaskDetail } from "@/types";
import { Avatar } from "@/components/avatar";
import { cn } from "@/lib/utils";
import { computeNextOrder } from "@/lib/board-order";
import { TaskDetailDialog } from "./task-detail-dialog";
import { EditTaskDialog } from "./edit-task-dialog";
import { DeleteTaskDialog } from "./delete-task-dialog";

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

function TaskCard({ task, onOpen, onDragStart }: {
  task: Task;
  onOpen: (task: Task) => void;
  onDragStart: (taskId: string) => void;
}) {
  return (
    <button
      type="button"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/task-id", task.id);
        e.dataTransfer.effectAllowed = "move";
        onDragStart(task.id);
      }}
      onClick={() => onOpen(task)}
      className="grid w-full gap-3 rounded-lg bg-surface p-4 text-left ring-1 ring-line transition-shadow hover:ring-accent-strong/40 cursor-grab active:cursor-grabbing"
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

/** One pending drop: insert `index` cards deep into `col`. */
type DragOver = { col: ColumnId; index: number };

export function TaskBoard({
  tasks,
  taskDetails = {},
  members = [],
  onSaveTask,
  onDeleteTask,
  onMoveTask,
  onReorder,
  onAddComment,
}: {
  tasks: Task[];
  taskDetails?: Record<string, TaskDetail>;
  members?: { id: string; name: string; role: string }[];
  onSaveTask: (task: TaskDetail) => Promise<boolean>;
  onDeleteTask: (taskId: string) => Promise<boolean>;
  onMoveTask: (taskId: string, column: ColumnId) => Promise<boolean>;
  onReorder: (column: ColumnId, taskIds: string[]) => Promise<boolean>;
  onAddComment: (taskId: string, text: string) => Promise<boolean>;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<DragOver | null>(null);
  const [order, setOrder] = useState<Record<ColumnId, string[]> | null>(null);
  const dragId = useRef<string | null>(null);

  // Cards render from the optimistic local order when one exists; otherwise the
  // server data is authoritative. A `null` order means "never reordered here".
  const colTaskIds = (col: ColumnId) => {
    // `order` holds id strings; the fallback yields Task objects. Normalize to ids.
    const ids = order
      ? order[col] ?? []
      : tasks.filter((t) => t.column === col).map((t) => t.id);
    return ids.map((id) => tasks.find((t) => t.id === id)).filter((t): t is Task => !!t);
  };

  // Compute the new column order for a drop at `index`, apply it optimistically,
  // then persist in the background. The parent reverts on failure.
  const dropAt = async (col: ColumnId, index: number) => {
    setDragOver(null);
    const id = dragId.current;
    dragId.current = null;
    if (!id) return;
    const moving = tasks.find((t) => t.id === id);
    if (!moving) return;

    const colTasks = colTaskIds(col);
    const without = colTasks.filter((t) => t.id !== id);
    let at = index;
    const origIdx = colTasks.findIndex((t) => t.id === id);
    // The indicator counts the card still at its home slot; if it sat before
    // the drop point, that slot is already gone once we insert.
    if (origIdx !== -1 && origIdx < at) at -= 1;
    at = Math.max(0, Math.min(at, without.length));

    const arr = [...without.slice(0, at), moving, ...without.slice(at)];
    const newIds = arr.map((t) => t.id);
    const same = colTasks.length === newIds.length && colTasks.every((t, i) => t.id === newIds[i]);
    if (same) return; // no-op — dropped back into its own position

    // Apply instantly so the board feels synchronous; revert if the server
    // rejects it (a failed reorder must leave the board back on the truth).
    // Seed non-target columns from the server truth so a drag never empties them.
    const prev = order;
    const next = computeNextOrder({
      order,
      columnOfId: Object.fromEntries(tasks.map((t) => [t.id, t.column])),
      movingId: id,
      target: col,
      targetIds: newIds,
    });
    setOrder(next);
    const ok = await onReorder(col, newIds);
    if (!ok) setOrder(prev); // restore the pre-drop layout
  };

  const over = (col: ColumnId, index: number) =>
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault(); // required — without it drop never fires
      setDragOver({ col, index });
    };

  return (
    <div
      className="grid grid-cols-4 items-start gap-4"
      onDragEnd={() => {
        setDragOver(null);
        dragId.current = null;
      }}
    >
      {COLUMNS.map((col) => {
        const colTasks = colTaskIds(col.id);
        const isOver = dragOver?.col === col.id;
        return (
          <div
            key={col.id}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setDragOver((cur) => (cur?.col === col.id ? null : cur));
              }
            }}
            className={cn(
              "grid content-start gap-2 rounded-lg bg-surface p-3 transition-colors",
              isOver && "bg-accent-soft/40",
            )}
          >
            <div className="flex items-center gap-2 px-1 py-1">
              <span className="text-[13.5px] font-medium text-ink">{col.name}</span>
              <span className="flex size-5 items-center justify-center rounded-full bg-well font-mono text-[10.5px] text-ink-2">
                {colTasks.length}
              </span>
              <span className="flex-1" />
              <ChevronDown className="size-[13px] text-ink-muted" />
            </div>
            {colTasks.map((t, i) => (
              <div key={t.id} className="relative w-full">
                {isOver && dragOver.index === i && <InsertLine />}
                <div
                  className="w-full"
                  onDragOver={over(col.id, i)}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                      setDragOver((cur) => (cur?.col === col.id && cur.index === i ? null : cur));
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    dropAt(col.id, i);
                  }}
                >
                  <TaskCard
                    task={t}
                    onOpen={(t) => setSelectedId(t.id)}
                    onDragStart={(id) => (dragId.current = id)}
                  />
                </div>
                {isOver && dragOver.index === i + 1 && <InsertLine />}
              </div>
            ))}
            {/* Trailing zone: append below the last card, or the whole column when empty. */}
            <div
              onDragOver={over(col.id, colTasks.length)}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setDragOver((cur) => (cur?.col === col.id ? null : cur));
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                dropAt(col.id, colTasks.length);
              }}
              className={cn("min-h-4", isOver && dragOver.index === colTasks.length && "relative")}
            >
              {isOver && dragOver.index === colTasks.length && <InsertLine />}
            </div>
          </div>
        );
      })}

      <TaskDetailDialog
        open={selectedId !== null}
        onOpenChange={(open) => !open && setSelectedId(null)}
        task={selectedId ? taskDetails[selectedId] ?? null : null}
        onEdit={() => {
          setEditId(selectedId);
          setEditing(true);
        }}
        onDeleteRequest={() => {
          const id = selectedId;
          setSelectedId(null); // close detail — the confirm dialog takes over
          setDeletingId(id);
        }}
        onMoveTask={onMoveTask}
        onAddComment={onAddComment}
        members={members}
      />
      <DeleteTaskDialog
        task={deletingId ? taskDetails[deletingId] ?? null : null}
        onOpenChange={(open) => !open && setDeletingId(null)}
        onConfirm={onDeleteTask}
      />
      <EditTaskDialog
        open={editing}
        onOpenChange={(open) => {
          setEditing(open);
          if (!open) setSelectedId(editId); // reopen detail after edit closes
        }}
        members={members}
        task={editId ? taskDetails[editId] ?? null : null}
        onSave={onSaveTask}
      />
    </div>
  );
}

function InsertLine() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 -translate-y-1 rounded-full bg-accent-strong" />
  );
}