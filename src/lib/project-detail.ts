import { asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { milestone, project, projectApproval, projectDocument, projectMember, task, taskComment, teamMember } from "@/db/schema";
import type {
  ApprovalHistoryEntry,
  ApprovalStep,
  Contributor,
  Milestone,
  ProjectDocument,
  ProjectDetail,
  Task,
  TaskDetail,
} from "@/types";

/** The shared approval chain — business rule, not per-project data. */
export const APPROVAL_CHAIN: ApprovalStep[] = [
  { name: "Draft", submitter: "Sales", reviewer: "—" },
  { name: "Submitted", submitter: "Sales", reviewer: "Project Manager" },
  { name: "PM Review", submitter: "Project Manager", reviewer: "Manager" },
  { name: "Manager Review", submitter: "Manager", reviewer: "Finance" },
  { name: "Finance Review", submitter: "Finance", reviewer: "General Manager" },
  { name: "GM Review", submitter: "General Manager", reviewer: "Direktur" },
  { name: "Director Approval", submitter: "Direktur", reviewer: "—" },
];

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" });

function weeksLeftLabel(endDate: string) {
  const days = Math.ceil((new Date(`${endDate}T23:59:59`).getTime() - Date.now()) / 86_400_000);
  if (days < 0) return "Overdue";
  if (days <= 7) return "1 week left";
  return `${Math.round(days / 7)} weeks left`;
}

function milestoneState(m: { completedAt: Date | null }, isFirstOpen: boolean) {
  if (m.completedAt) return "done" as const;
  return isFirstOpen ? ("current" as const) : ("upcoming" as const);
}

/** Loads one project with its members, milestones and tasks from the DB. */
export async function loadProjectDetail(id: string): Promise<{
  project: ProjectDetail;
  tasks: Task[];
  taskDetails: Record<string, TaskDetail>;
  members: { id: string; name: string; role: string }[];
  approvalHistory: ApprovalHistoryEntry[];
  documents: ProjectDocument[];
} | null> {
  const rows = await db
    .select({
      p: project,
      managerName: teamMember.name,
    })
    .from(project)
    .leftJoin(teamMember, eq(project.managerId, teamMember.id))
    .where(eq(project.id, id))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  const p = row.p;

  const [members, milestones, taskRows, approvalRows, docRows] = await Promise.all([
    db
      .select({ id: teamMember.id, name: teamMember.name, role: teamMember.role })
      .from(projectMember)
      .innerJoin(teamMember, eq(projectMember.teamMemberId, teamMember.id))
      .where(eq(projectMember.projectId, id)),
    db.select().from(milestone).where(eq(milestone.projectId, id)).orderBy(asc(milestone.position)),
    db
      .select({
        t: task,
        picName: teamMember.name,
        teamSize: sql<number>`(SELECT count(*)::int FROM task_member tm WHERE tm.task_id = ${task.id})`,
      })
      .from(task)
      .leftJoin(teamMember, eq(task.picId, teamMember.id))
      .where(eq(task.projectId, id))
      .orderBy(asc(task.position)),
    db
      .select({ a: projectApproval, actorName: teamMember.name, actorRole: teamMember.role })
      .from(projectApproval)
      .leftJoin(teamMember, eq(projectApproval.actorId, teamMember.id))
      .where(eq(projectApproval.projectId, id))
      .orderBy(desc(projectApproval.createdAt)),
    db
      .select({ d: projectDocument, uploaderName: teamMember.name })
      .from(projectDocument)
      .leftJoin(teamMember, eq(projectDocument.uploadedBy, teamMember.id))
      .where(eq(projectDocument.projectId, id))
      .orderBy(desc(projectDocument.createdAt)),
  ]);

  let currentFound = false;
  const mappedMilestones: Milestone[] = milestones.map((m) => ({
    id: m.id,
    name: m.name,
    date: m.dueDate
      ? new Date(`${m.dueDate}T00:00:00`).toLocaleDateString("en-US", { day: "numeric", month: "short" })
      : "",
    state: milestoneState(m, !currentFound && (currentFound = !m.completedAt)),
  }));

  const contributors: Contributor[] = members.map((mem, i) => ({
    name: mem.name,
    role: mem.role,
    hours: "—", // ponytail: real hours once the timesheet module is DB-backed
    initials: mem.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase(),
    tone: (["accent", "sage", "slate", "danger", "neutral"] as const)[i % 5],
  }));

  const tasksDone = taskRows.filter((r) => r.t.column === "done").length;

  const detail: ProjectDetail = {
    id: p.id,
    name: p.name,
    client: p.client,
    fullTitle: `${p.client} — ${p.name}`,
    dates: `${fmtDate(p.startDate)} – ${fmtDate(p.endDate)}`,
    progress: taskRows.length > 0 ? Math.round((tasksDone / taskRows.length) * 100) : 0,
    team: contributors.slice(0, 3).map((c) => ({ initials: c.initials, tone: c.tone })),
    teamMore: contributors.length > 3 ? `+${contributors.length - 3}` : "",
    status: p.status as ProjectDetail["status"],
    description: p.description ?? "",
    manager: row.managerName ?? "—",
    deadline: fmtDate(p.endDate),
    weeksLeft: weeksLeftLabel(p.endDate),
    tasksDone,
    tasksTotal: taskRows.length,
    range: `${fmtDate(p.startDate)} – ${fmtDate(p.endDate)} · ${weeksLeftLabel(p.endDate).replace(" left", "")}`,
    milestones: mappedMilestones,
    contributors,
    // Approvals: current step is stored; status text derives from the latest
    // history entry so rejections show up immediately.
    approvalsStatus: (() => {
      const last = approvalRows[0]?.a;
      if (last && last.action === "rejected" && last.stepIndex === p.approvalCurrent) {
        return `Rejected at ${last.step}`;
      }
      if (p.approvalCurrent >= APPROVAL_CHAIN.length - 1) return "Fully approved";
      return `Awaiting ${APPROVAL_CHAIN[p.approvalCurrent].name}`;
    })(),
    approvalChain: APPROVAL_CHAIN,
    approvalRoles: APPROVAL_CHAIN.map((s) => (s.reviewer === "—" ? s.submitter : s.reviewer)),
    approvalCurrent: p.approvalCurrent,
    approvalRequests: [],
  };

  const shortName = (full: string | null) =>
    full ? `${full.split(/\s+/)[0]} ${full.split(/\s+/)[1]?.[0] ?? ""}.`.trim() : "—";

  const relativeTime = (d: Date) => {
    const mins = Math.floor((Date.now() - d.getTime()) / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} h ago`;
    return new Date(d).toLocaleDateString("en-US", { day: "numeric", month: "short" });
  };

  const COLUMN_LABEL: Record<string, string> = {
    backlog: "Backlog",
    todo: "To do",
    "in-progress": "In progress",
    done: "Done",
  };

  const mappedTasks: Task[] = taskRows.map((r, i) => ({
    id: r.t.id,
    title: r.t.title,
    priority: r.t.priority as Task["priority"],
    due: r.t.dueDate ? `Due ${new Date(`${r.t.dueDate}T00:00:00`).toLocaleDateString("en-US", { day: "numeric", month: "short" })}` : "—",
    pic: shortName(r.picName),
    picRef: { initials: r.picName ? r.picName.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() : "?", tone: (["accent", "sage", "slate", "danger", "neutral"] as const)[i % 5] },
    teamSize: r.teamSize || 1,
    column: r.t.column as Task["column"],
  }));

  // Assignees per task for the detail dialog.
  const assigneeRows = taskRows.length
    ? await db
        .select({ taskId: sql<string>`tm.task_id`, id: teamMember.id, name: teamMember.name, role: teamMember.role })
        .from(sql`task_member tm`)
        .innerJoin(teamMember, sql`tm.team_member_id = ${teamMember.id}`)
        .where(sql`tm.task_id IN (${sql.join(taskRows.map((r) => sql`${r.t.id}`), sql`, `)})`)
    : [];
  const toneFor = (i: number) => (["accent", "sage", "slate", "danger", "neutral"] as const)[i % 5];

  // Comments per task (with author) for the detail dialog.
  const commentRows = taskRows.length
    ? await db
        .select({
          taskId: taskComment.taskId,
          id: taskComment.id,
          text: taskComment.text,
          createdAt: taskComment.createdAt,
          author: teamMember.name,
          authorId: teamMember.id,
        })
        .from(taskComment)
        .innerJoin(teamMember, eq(taskComment.authorMemberId, teamMember.id))
        .where(sql`${taskComment.taskId} IN (${sql.join(taskRows.map((r) => sql`${r.t.id}`), sql`, `)})`)
        .orderBy(taskComment.createdAt)
    : [];

  const taskDetails: Record<string, TaskDetail> = {};
  for (const [i, r] of taskRows.entries()) {
    const team = assigneeRows
      .filter((a) => a.taskId === r.t.id)
      .map((a, j) => ({
        ref: { initials: a.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase(), tone: toneFor(j) },
        name: a.name,
        role: a.role,
        isPic: a.id === r.t.picId,
        selected: true,
      }));
    const picEntry = team.find((m) => m.isPic);
    taskDetails[r.t.id] = {
      ...mappedTasks[i],
      status: COLUMN_LABEL[r.t.column] ?? r.t.column,
      created: new Date(r.t.createdAt).toLocaleDateString("en-US", { day: "numeric", month: "short" }),
      dueFull: r.t.dueDate ? fmtDate(r.t.dueDate) : "—",
      description: r.t.description ?? "",
      comments: commentRows
        .filter((c) => c.taskId === r.t.id)
        .map((c) => ({
          initials: c.author.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() || "?",
          tone: "accent" as const,
          author: c.author,
          time: relativeTime(c.createdAt),
          text: c.text,
        })),
      team: team.length > 0 ? team : [],
    };
    if (!picEntry && members.length > 0) {
      // PIC row missing (picId null) — fall back to the manager so dialog has a face.
      taskDetails[r.t.id].team.unshift({
        ref: { initials: members[0].name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase(), tone: "accent" },
        name: members[0].name,
        role: members[0].role,
        isPic: true,
        selected: true,
      });
    }
  }

  const approvalHistory: ApprovalHistoryEntry[] = approvalRows.map((r) => ({
    id: r.a.id,
    step: r.a.step,
    action: r.a.action as ApprovalHistoryEntry["action"],
    actorName: r.actorName ?? "—",
    actorRole: r.actorRole ?? "—",
    note: r.a.note,
    at: new Date(r.a.createdAt).toLocaleString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }),
  }));

  const documents: ProjectDocument[] = docRows.map((r) => ({
    id: r.d.id,
    name: r.d.name,
    storagePath: r.d.storagePath,
    mimeType: r.d.mimeType,
    sizeBytes: r.d.sizeBytes,
    uploadedBy: r.uploaderName ?? "—",
    createdAt: new Date(r.d.createdAt).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }),
  }));

  return {
    project: detail,
    tasks: mappedTasks,
    taskDetails,
    members: members.map((mem) => ({ id: mem.id, name: mem.name, role: mem.role })),
    approvalHistory,
    documents,
  };
}
