"use client";

import { AtSign, Check, ChevronDown, Loader2, Pencil, Send, Trash2, X } from "lucide-react";
import { useMemo, useState } from "react";
import { Select } from "radix-ui";
import type { ColumnId, TaskDetail } from "@/types";
import { Avatar } from "@/components/avatar";
import { Modal, ModalFooter } from "@/components/modal";
import { Button } from "@/components/ui/button";
import { initialsOf, toneFor } from "@/lib/member-display";
import { COLUMNS } from "./task-board";

const PRIO_BADGE: Record<string, string> = {
  High: "bg-danger-soft text-danger",
  Medium: "bg-well text-ink-2",
  Low: "bg-sage-soft text-sage",
};

const selectContentClass =
  "z-50 rounded-md border border-line bg-surface p-1.5 text-ink shadow-2xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95";

export function TaskDetailDialog({
  open,
  onOpenChange,
  task,
  onEdit,
  onDeleteRequest,
  onMoveTask,
  onAddComment,
  members = [],
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: TaskDetail | null;
  onEdit: () => void;
  onDeleteRequest: () => void;
  onMoveTask: (taskId: string, column: ColumnId) => Promise<boolean>;
  onAddComment: (taskId: string, text: string) => Promise<boolean>;
  members?: { id: string; name: string; role: string }[];
}) {
  const pic = (task?.team.find((m) => m.isPic) ?? task?.team[0])!;
  const [column, setColumn] = useState<ColumnId>("backlog");
  const [saving, setSaving] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [mentionOpen, setMentionOpen] = useState(false);
  const [mentionQuery, setMentionQuery] = useState("");
  const [posting, setPosting] = useState(false);

  // Seed the dropdown from the task's status whenever the dialog opens (a
  // fresh opener means a fresh task, e.g. after an edit saved on the DB).
  const [prevOpen, setPrevOpen] = useState(open);

  // Local comment list seeded from the task; a posted comment appends here
  // without waiting for a server round-trip to rebuild the dialog.
  const [comments, setComments] = useState(task?.comments ?? []);
  if (prevOpen !== open) setComments(task?.comments ?? []);
  const currentColumn = (COLUMNS.find((c) => c.name === task?.status)?.id ??
    task?.column ??
    "backlog") as ColumnId;
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) setColumn(currentColumn);
  }

  const dirty = column !== currentColumn;

  const saveStatus = async () => {
    if (!task || !dirty || saving) return;
    setSaving(true);
    try {
      if ((await onMoveTask(task.id, column)) !== false) onOpenChange(false);
    } finally {
      setSaving(false);
    }
  };

  const handleCommentChange = (value: string) => {
    setCommentText(value);
    updateMention(value);
  };

  const [mentionIdx, setMentionIdx] = useState(0);
  const mentionCandidates = useMemo(() => {
    const q = mentionQuery.trim().toLowerCase();
    const list = q ? members.filter((m) => m.name.toLowerCase().includes(q)) : members;
    return list.slice(0, 6); // cap long teams
  }, [members, mentionQuery]);

  // Parse "@prefix" at the end of the current token whenever the caret sits
  // after a "@". Only then show the suggestion list.
  const updateMention = (value: string) => {
    const at = value.lastIndexOf("@");
    if (at === -1 || at > value.length - 1 || value[at + 1] === " ") {
      setMentionOpen(false);
      return;
    }
    setMentionQuery(value.slice(at + 1));
    setMentionIdx(0);
    setMentionOpen(true);
  };

  const selectMention = (name: string) => {
    const at = commentText.lastIndexOf("@");
    if (at === -1) return;
    // Keep whatever came before "@" (text, space) and swap in the chosen name.
    setCommentText(commentText.slice(0, at) + `@${name} `);
    setMentionOpen(false);
    setMentionIdx(0);
  };

  const onCommentKeyDown = (e: React.KeyboardEvent) => {
    if (!mentionOpen || mentionCandidates.length === 0) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setMentionIdx((i) => (i + 1) % mentionCandidates.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setMentionIdx((i) => (i - 1 + mentionCandidates.length) % mentionCandidates.length); }
    else if (e.key === "Enter") { e.preventDefault(); const c = mentionCandidates[mentionIdx]; if (c) selectMention(c.name); }
    else if (e.key === "Escape") { setMentionOpen(false); }
  };

  const postComment = async () => {
    if (!task || !commentText.trim() || posting) return;
    setPosting(true);
    try {
      const ok = await onAddComment(task.id, commentText.trim());
      if (ok) {
        // Optimistically append; the dialog's number updates immediately and
        // the server rebroadcasts via refresh once the user navigates.
        setComments((prev) => [
          ...prev,
          {
            initials: task.team.find((m) => m.isPic)?.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() ?? "?",
            tone: "accent" as const,
            author: task.team.find((m) => m.isPic)?.name ?? "You",
            time: "just now",
            text: commentText.trim(),
          },
        ]);
        setCommentText("");
      }
    } finally {
      setPosting(false);
      setMentionOpen(false);
    }
  };

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      {task && (
        <div className="w-[640px] max-w-full">
          <div className="flex items-center justify-between px-6 pt-6 pb-4">
            <span className={`rounded-pill px-2.5 py-1 text-[10px] font-medium ${PRIO_BADGE[task.priority]}`}>
              {task.priority}
            </span>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close"
              className="flex size-[34px] items-center justify-center rounded-md bg-well text-ink-2 hover:text-ink"
            >
              <X className="size-[15px]" />
            </button>
          </div>
          <div className="grid gap-5 px-6 pb-6">
            <div className="grid gap-1">
              <h2 className="font-heading text-[25px] font-semibold text-ink">{task.title}</h2>
              <span className="font-mono text-[11.5px] text-ink-muted">
                {task.id.toUpperCase()} · {task.status} · created {task.created}
              </span>
            </div>
            <div className="grid gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Status · kanban column</span>
              <div className="flex items-center gap-2.5">
                <Select.Root value={column} onValueChange={(c) => setColumn(c as ColumnId)}>
                  <Select.Trigger className="flex h-10 flex-1 items-center justify-between gap-2 rounded-md bg-well px-3 text-sm text-ink outline-none">
                    <div className="flex items-center gap-2.5">
                      <span className="size-2 rounded-full bg-accent-strong" />
                      <Select.Value />
                    </div>
                    <Select.Icon>
                      <ChevronDown className="size-[15px] shrink-0 text-ink-2" />
                    </Select.Icon>
                  </Select.Trigger>
                  <Select.Portal>
                    <Select.Content className={selectContentClass} position="popper" sideOffset={4}>
                      <Select.Viewport>
                        {COLUMNS.map((c) => (
                          <Select.Item
                            key={c.id}
                            value={c.id}
                            className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-2 text-sm text-ink outline-none select-none data-highlighted:bg-well"
                          >
                            <Select.ItemText>{c.name}</Select.ItemText>
                            <Select.ItemIndicator>
                              <Check className="size-4 text-accent-strong" />
                            </Select.ItemIndicator>
                          </Select.Item>
                        ))}
                      </Select.Viewport>
                    </Select.Content>
                  </Select.Portal>
                </Select.Root>
                {dirty && (
                  <Button className="h-10 gap-2 px-4" disabled={saving} onClick={saveStatus}>
                    {saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
                    {saving ? "Saving…" : "Save status"}
                  </Button>
                )}
              </div>
            </div>
            <div className="grid gap-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Description</span>
              <p className="text-sm leading-relaxed text-ink-2">{task.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2 rounded-md bg-well p-3.5">
                <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-muted">PIC · person in charge</span>
                <div className="flex items-center gap-2.5">
                  <Avatar initials={pic.ref.initials} tone={pic.ref.tone} size={26} />
                  <div className="grid">
                    <span className="text-[13px] text-ink">{pic.name}</span>
                    <span className="font-mono text-[10.5px] text-ink-muted">{pic.role}</span>
                  </div>
                </div>
              </div>
              <div className="grid gap-2 rounded-md bg-well p-3.5">
                <span className="font-mono text-[10.5px] uppercase tracking-wide text-ink-muted">Team · {task.team.filter((m) => m.selected).length} members</span>
                <div className="flex items-center gap-2.5">
                  {task.team.slice(0, 2).map((m) => (
                    <Avatar key={m.name} initials={m.ref.initials} tone={m.ref.tone} size={26} />
                  ))}
                  <span className="text-[12.5px] text-ink-2">{task.team.slice(0, 2).map((m) => m.name.split(" ")[0] + " " + m.name.split(" ")[1][0] + ".").join(" · ")}</span>
                </div>
              </div>
            </div>
            <div className="grid gap-3">
              <span className="font-mono text-[11px] uppercase tracking-wide text-ink-muted">Comments · {comments.length}</span>
              {comments.map((c) => (
                <div key={c.author + c.time + c.text} className="flex gap-3">
                  <Avatar initials={c.initials} tone={c.tone} size={24} />
                  <div className="grid flex-1 gap-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[12.5px] font-medium text-ink">{c.author}</span>
                      <span className="font-mono text-[10.5px] text-ink-muted">{c.time}</span>
                    </div>
                    <p className="text-[13px] text-ink-2 whitespace-pre-wrap break-words">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="relative">
              {mentionOpen && (
                <>
                  <div className="absolute bottom-full left-0 z-50 mb-1.5 max-h-[208px] w-full overflow-y-auto rounded-md border border-line bg-surface p-1 shadow-2xl">
                    {mentionCandidates.length === 0 ? (
                      <p className="px-2.5 py-2 text-[12.5px] text-ink-muted">No teammates match “{mentionQuery}”</p>
                    ) : (
                      mentionCandidates.map((m, i) => (
                        <button
                          key={m.id}
                          type="button"
                          onMouseDown={(e) => { e.preventDefault(); selectMention(m.name); }}
                          onMouseEnter={() => setMentionIdx(i)}
                          className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] text-ink ${i === mentionIdx ? "bg-well" : "hover:bg-well"}`}
                        >
                          <Avatar initials={initialsOf(m.name)} tone={toneFor(members.findIndex((x) => x.id === m.id))} size={20} />
                          <span className="truncate">{m.name}</span>
                          <span className="ml-auto font-mono text-[10.5px] text-ink-muted">{m.role}</span>
                        </button>
                      ))
                    )}
                  </div>
                  {mentionCandidates.length === 1 && (
                    <span className="mt-1 block text-[11px] text-ink-muted">Press Enter to mention {mentionCandidates[0].name}</span>
                  )}
                </>
              )}
              <div className="flex h-10 items-center rounded-md bg-well px-3">
                <input
                  value={commentText}
                  onChange={(e) => handleCommentChange(e.target.value)}
                  onKeyDown={onCommentKeyDown}
                  placeholder="Add a comment…"
                  className="min-w-0 w-full bg-transparent text-[13.5px] text-ink outline-none placeholder:text-ink-muted"
                />
                <span className="flex shrink-0 items-center gap-1 pr-1 font-mono text-[10.5px] text-ink-muted" title="Type @ to mention a teammate">
                  <AtSign className="size-3" />
                  mention
                </span>
                <Button className="h-7 gap-1.5 px-3 text-[13px]" onClick={postComment} disabled={posting || !commentText.trim()}>
                  <Send className="size-3.5" />
                  {posting ? "Posting…" : "Post"}
                </Button>
              </div>
            </div>
          </div>
          <ModalFooter>
            <Button
              variant="secondary"
              className="h-9 gap-2 px-4 bg-transparent text-danger hover:bg-danger-soft/60"
              disabled={saving}
              onClick={onDeleteRequest}
            >
              <Trash2 className="size-4" />
              Delete
            </Button>
            <span className="flex-1" />
            <Button
              variant="secondary"
              className="h-9 gap-2 px-4"
              disabled={saving}
              onClick={() => {
                onOpenChange(false);
                onEdit();
              }}
            >
              <Pencil className="size-4" />
              Edit task
            </Button>
          </ModalFooter>
        </div>
      )}
    </Modal>
  );
}