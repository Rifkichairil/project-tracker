import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { project, projectApproval, teamMember } from "@/db/schema";
import { APPROVAL_CHAIN } from "@/lib/project-detail";

const ACTIONS = ["approved", "rejected", "returned", "submitted"] as const;
type Action = (typeof ACTIONS)[number];

/**
 * POST /api/projects/[id]/approvals — record an approval-chain action.
 * Body: { action: Action, stepIndex?: number, note?: string }
 * Approved advances the chain; rejected/returned keep the current step.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { action?: string; stepIndex?: number; note?: string };
  if (!body.action || !ACTIONS.includes(body.action as Action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }
  const action = body.action as Action;

  // The actor is the signed-in user's linked team member.
  const actorRows = await db
    .select({ id: teamMember.id })
    .from(teamMember)
    .where(eq(teamMember.userId, session.user.id))
    .limit(1);
  if (actorRows.length === 0) {
    return NextResponse.json(
      { error: "Your account is not linked to a team member" },
      { status: 403 },
    );
  }

  const rows = await db.select().from(project).where(eq(project.id, (await params).id)).limit(1);
  const proj = rows[0];
  if (!proj) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const stepIndex = Math.min(Math.max(body.stepIndex ?? proj.approvalCurrent, 0), APPROVAL_CHAIN.length - 1);
  const step = APPROVAL_CHAIN[stepIndex].name;

  await db.insert(projectApproval).values({
    id: crypto.randomUUID(),
    projectId: proj.id,
    stepIndex,
    step,
    action,
    actorId: actorRows[0].id,
    note: body.note?.trim() || null,
  });

  // Approving advances the chain; anything else keeps the current step.
  if (action === "approved") {
    await db
      .update(project)
      .set({ approvalCurrent: Math.min(stepIndex + 1, APPROVAL_CHAIN.length - 1), updatedAt: new Date() })
      .where(eq(project.id, proj.id));
  }

  return NextResponse.json({ ok: true, step, action }, { status: 201 });
}
