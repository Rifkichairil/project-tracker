import { db } from "@/db";
import { teamMember } from "@/db/schema";

/** Roles that get notified on project creation and timeline changes. */
export const ROLE_GROUPS = ["Admin", "Manager", "Project Manager", "Sales"] as const;

/** Every team member whose role is in the list, with their email. */
export async function findRoleRecipients(roles: string[]): Promise<{ name: string; email: string }[]> {
  const rows = await db.select({ name: teamMember.name, email: teamMember.email, role: teamMember.role }).from(teamMember);
  return rows
    .filter((r) => roles.includes(r.role))
    .map(({ name, email }) => ({ name, email }));
}

/** Team members by id (for assignment notifications). */
export async function findMembersById(ids: string[]): Promise<{ id: string; name: string; email: string }[]> {
  if (ids.length === 0) return [];
  const rows = await db.select({ id: teamMember.id, name: teamMember.name, email: teamMember.email }).from(teamMember);
  const wanted = new Set(ids);
  return rows.filter((r) => wanted.has(r.id));
}