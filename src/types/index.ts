export interface DashboardStat {
  title: string;
  value: string;
  change: string;
}

export type AvatarTone = "accent" | "sage" | "slate" | "danger" | "neutral";

export interface AvatarRef {
  initials: string;
  tone: AvatarTone;
}

export type EntryStatus = "Submitted" | "Approved" | "Draft";

export interface Entry {
  id: string;
  date: string;          // "Mon, Oct 14"
  project: string;
  memberName?: string;   // team member who logged this entry
  description: string;
  hours: string;         // "8.0 h"
  span: string;          // "09:00 – 17:00"
  status: EntryStatus;
  projectId?: string;    // DB id of the project, present on DB-backed entries
}

export const ROLES = [
  "Admin",
  "Sales",
  "Project Manager",
  "Manager",
  "Finance",
  "General Manager",
  "Direktur",
  "Member",
] as const;
export type Role = (typeof ROLES)[number];

export const MEMBER_STATUSES = ["Active", "Invited", "Suspended"] as const;
export type MemberStatus = (typeof MEMBER_STATUSES)[number];

export interface Member extends AvatarRef {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: MemberStatus;
  lastActive: string;    // "Today", "Yesterday", "—", …
}

export type ProjectStatus = "On track" | "At risk" | "On hold" | "Planned";

export interface Project {
  id: string;            // URL slug, e.g. "website-refresh"
  name: string;          // "Website refresh"
  client: string;        // "Acme Studio"
  fullTitle: string;     // "Acme Studio — Website refresh"
  dates: string;         // "Oct 14 – Dec 20"
  progress: number;      // 0–100
  team: AvatarRef[];
  teamMore: string;      // "+2"
  status: ProjectStatus;
}

export type MilestoneState = "done" | "current" | "upcoming";

export interface Milestone {
  id: string;
  name: string;
  date: string;
  state: MilestoneState;
}

export interface Contributor extends AvatarRef {
  name: string;
  role: string;
  hours: string;         // "38.5 h"
}

export interface ApprovalStep {
  name: string;      // "PM Review"
  submitter: string; // role that submits at this step
  reviewer: string;  // role that reviews/approves at this step
}

export type ApprovalState = "pending" | "approved";

export type ApprovalAction = "submitted" | "approved" | "rejected" | "returned";

export interface ApprovalHistoryEntry {
  id: string;
  step: string;        // chain step name, e.g. "Manager Review"
  action: ApprovalAction;
  actorName: string;
  actorRole: string;
  note: string | null;
  at: string;          // formatted timestamp
}

export interface ApprovalRequest {
  id: string;
  title: string;         // "Time sheet · Week 42"
  sub: string;           // "Jonas Weber · submitted Oct 19"
  hours: string;
  state: ApprovalState;
}

export interface ProjectDetail extends Project {
  description: string;
  manager: string;
  deadline: string;      // "Dec 20, 2024"
  weeksLeft: string;     // "6 weeks left"
  tasksDone: number;
  tasksTotal: number;
  range: string;         // "Oct 14 – Dec 20, 2024 · 10 weeks"
  milestones: Milestone[];
  contributors: Contributor[];
  approvalsStatus: string;          // "Awaiting manager review"
  approvalChain: ApprovalStep[];    // 7-step chain, Draft → Director Approval
  approvalRoles: string[];          // reviewer role per step, for pill captions
  approvalCurrent: number;          // index of current step
  approvalRequests: ApprovalRequest[];
}

export type TaskPriority = "High" | "Medium" | "Low";
export type ColumnId = "backlog" | "todo" | "in-progress" | "done";

export interface Task {
  id: string;            // "tsk-104"
  title: string;
  priority: TaskPriority;
  due: string;           // "Due Nov 18"
  pic: string;           // "Jonas W."
  picRef: AvatarRef;
  teamSize: number;      // 2 → "2 members"
  column: ColumnId;
}

export interface Comment extends AvatarRef {
  author: string;
  time: string;          // "2 h ago"
  text: string;
}

export interface TaskDetail extends Task {
  status: string;        // "In progress"
  created: string;       // "Nov 12"
  dueFull: string;       // "Nov 18, 2024"
  description: string;
  comments: Comment[];
  team: { ref: AvatarRef; name: string; role: string; isPic: boolean; selected: boolean }[];
}

/** Raw form values for creating a task (DB-backed). */
export interface TaskInput {
  title: string;
  description: string;
  priority: TaskPriority;
  column: ColumnId;
  dueDate: string;       // YYYY-MM-DD
  picId: string;
  teamIds: string[];
}

export interface ProjectDocument {
  id: string;
  name: string;
  storagePath: string;   // UploadThing URL
  mimeType: string | null;
  sizeBytes: number | null;
  uploadedBy: string;    // actor display name
  createdAt: string;     // formatted date
}
