import { sql } from "drizzle-orm";
import { boolean, date, index, integer, numeric, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified")
    .notNull()
    .default(sql`false`),
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
});

/**
 * Team members. Created by an invite from the Team module; the unique invite
 * code is what a person uses to sign up. `userId` links the member to their
 * Better Auth account once they redeem the code.
 */
export const teamMember = pgTable(
  "team_member",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    role: text("role").notNull().default("Member"), // Admin | Sales | Project Manager | Manager | Finance | General Manager | Direktur | Member
    status: text("status").notNull().default("Invited"), // Invited | Active | Suspended
    inviteCode: text("invite_code").notNull(),
    invitedAt: timestamp("invited_at", { withTimezone: true }),
    lastActiveAt: timestamp("last_active_at", { withTimezone: true }),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("team_member_invite_code_idx").on(table.inviteCode),
    uniqueIndex("team_member_email_idx").on(table.email),
    index("team_member_user_idx").on(table.userId),
  ],
);

/**
 * Projects. `progress` is derived from task completion counts — see
 * loadProjectDetail and GET /api/projects.
 */
export const project = pgTable(
  "project",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    client: text("client").notNull(),
    description: text("description"),
    status: text("status").notNull().default("Planned"), // On track | At risk | On hold | Planned
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    managerId: text("manager_id").references(() => teamMember.id, { onDelete: "set null" }),
    approvalCurrent: integer("approval_current").notNull().default(0), // index into APPROVAL_CHAIN
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("project_manager_idx").on(table.managerId)],
);

/** Project ↔ team_member junction: who is on a project's team. */
export const projectMember = pgTable(
  "project_member",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    teamMemberId: text("team_member_id")
      .notNull()
      .references(() => teamMember.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("project_member_unique_idx").on(table.projectId, table.teamMemberId),
    index("project_member_member_idx").on(table.teamMemberId),
  ],
);

/** Project milestones; state (done/current/upcoming) is derived, not stored. */
export const milestone = pgTable(
  "milestone",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    dueDate: date("due_date"), // nullable — new projects start with no dates set
    position: integer("position").notNull().default(0),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("milestone_project_idx").on(table.projectId)],
);

/**
 * Tasks on the board. `column` mirrors the kanban lane
 * (backlog | todo | in-progress | done).
 */
export const task = pgTable(
  "task",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    description: text("description"),
    priority: text("priority").notNull().default("Medium"), // High | Medium | Low
    column: text("column").notNull().default("backlog"), // backlog | todo | in-progress | done
    dueDate: date("due_date"),
    picId: text("pic_id").references(() => teamMember.id, { onDelete: "set null" }),
    position: integer("position").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("task_project_idx").on(table.projectId),
    index("task_column_idx").on(table.projectId, table.column),
    index("task_pic_idx").on(table.picId),
  ],
);

/** Comments posted on a task. A comment may @-mention team members. */
export const taskComment = pgTable(
  "task_comment",
  {
    id: text("id").primaryKey(),
    taskId: text("task_id")
      .notNull()
      .references(() => task.id, { onDelete: "cascade" }),
    authorMemberId: text("author_member_id")
      .notNull()
      .references(() => teamMember.id, { onDelete: "cascade" }),
    text: text("text").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("task_comment_task_idx").on(table.taskId, table.createdAt)],
);

/** Task ↔ team_member junction: assignees besides the PIC. */
export const taskMember = pgTable(
  "task_member",
  {
    id: text("id").primaryKey(),
    taskId: text("task_id")
      .notNull()
      .references(() => task.id, { onDelete: "cascade" }),
    teamMemberId: text("team_member_id")
      .notNull()
      .references(() => teamMember.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex("task_member_unique_idx").on(table.taskId, table.teamMemberId),
    index("task_member_member_idx").on(table.teamMemberId),
  ],
);

/**
 * Approval history per project: one row per action taken on the approval
 * chain (submitted / approved / rejected / returned).
 */
export const projectApproval = pgTable(
  "project_approval",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    stepIndex: integer("step_index").notNull().default(0), // index into APPROVAL_CHAIN
    step: text("step").notNull(), // chain step name, e.g. "Manager Review"
    action: text("action").notNull(), // submitted | approved | rejected | returned
    actorId: text("actor_id").references(() => teamMember.id, { onDelete: "set null" }),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("project_approval_project_idx").on(table.projectId)],
);

/**
 * Time sheet entries. One row per person per day per project block; hours are
 * derived from the logged start/end times.
 */
export const timeEntry = pgTable(
  "time_entry",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    memberId: text("member_id")
      .notNull()
      .references(() => teamMember.id, { onDelete: "cascade" }),
    workDate: date("work_date").notNull(),
    hours: numeric("hours", { precision: 4, scale: 1 }).notNull(),
    startTime: text("start_time").notNull().default("09:00"),
    endTime: text("end_time").notNull().default("17:00"),
    description: text("description"),
    status: text("status").notNull().default("Draft"), // Draft | Submitted | Approved | Rejected
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("time_entry_member_date_idx").on(table.memberId, table.workDate),
    index("time_entry_project_idx").on(table.projectId),
  ],
);

/**
 * Documents attached to a project. Only metadata lives here — the file itself
 * goes to object storage and is referenced by storagePath.
 */
export const projectDocument = pgTable(
  "project_document",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => project.id, { onDelete: "cascade" }),
    uploadedBy: text("uploaded_by").references(() => teamMember.id, { onDelete: "set null" }),
    name: text("name").notNull(), // display name, e.g. "Proposal v2.pdf"
    storagePath: text("storage_path").notNull(),
    mimeType: text("mime_type"),
    sizeBytes: integer("size_bytes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("project_document_project_idx").on(table.projectId)],
);

/**
 * Role-based access control. One row per (role, module) pair. Each flag
 * controls a CRUD verb for that module. The seeded defaults give Admin
 * full access and Members time-sheets-only.
 */
export const permission = pgTable(
  "permission",
  {
    id: text("id").primaryKey(),
    role: text("role").notNull(),       // e.g. "Admin", "Member", "Manager"
    module: text("module").notNull(),   // e.g. "timesheets", "projects", "team"
    canCreate: boolean("can_create").notNull().default(false),
    canRead: boolean("can_read").notNull().default(false),
    canUpdate: boolean("can_update").notNull().default(false),
    canDelete: boolean("can_delete").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("permission_role_module_idx").on(table.role, table.module)],
);

/**
 * In-app notifications. One row per notification per user; unread until
 * the user opens or explicitly marks as read.
 */
export const notification = pgTable(
  "notification",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    body: text("body"),
    href: text("href"),          // deep-link to relevant page, e.g. "/projects/abc?tab=approvals"
    read: boolean("read").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("notification_user_read_idx").on(table.userId, table.read),
    index("notification_user_idx").on(table.userId),
  ],
);
