import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { project, projectApproval, projectMember, teamMember } from "@/db/schema";
import { APPROVAL_CHAIN } from "@/lib/project-detail";
import { createNotification } from "@/lib/notify";
import { sendApprovalEmail } from "@/lib/mail";

const ACTIONS = ["approved", "rejected", "returned", "submitted"] as const;
type Action = (typeof ACTIONS)[number];

/**
 * POST /api/projects/[id]/approvals — record an approval-chain action.
 * Body: { action: Action, stepIndex?: number, note?: string }
 * Approved advances the chain; rejected/returned keep the current step.
 *
 * Role enforcement: only the role matching APPROVAL_CHAIN[current].reviewer
 * may approve/reject at the current step. Submitted bypasses role check
 * (anyone on the project can submit to start the chain).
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
    .select({ id: teamMember.id, name: teamMember.name, role: teamMember.role })
    .from(teamMember)
    .where(eq(teamMember.userId, session.user.id))
    .limit(1);
  if (actorRows.length === 0) {
    return NextResponse.json(
      { error: "Your account is not linked to a team member" },
      { status: 403 },
    );
  }
  const actor = actorRows[0];

  const rows = await db.select().from(project).where(eq(project.id, (await params).id)).limit(1);
  const proj = rows[0];
  if (!proj) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const stepIndex = Math.min(Math.max(body.stepIndex ?? proj.approvalCurrent, 0), APPROVAL_CHAIN.length - 1);
  const step = APPROVAL_CHAIN[stepIndex];

  // ── Role enforcement ──────────────────────────────────────────────
  // "submitted" is the initial action that starts the chain — anyone may do it.
  // For approve/reject/returned, the actor's role must match the reviewer role.
  if (action !== "submitted") {
    const requiredRole = step.reviewer;
    if (requiredRole !== "—" && actor.role !== requiredRole) {
      return NextResponse.json(
        {
          error: `Only the ${requiredRole} role can ${action} at the "${step.name}" step. Your role: ${actor.role}.`,
        },
        { status: 403 },
      );
    }
  }

  // Only the currently-active step can be acted on. A stale request (client
  // cached an old approvalCurrent, or another reviewer already advanced the
  // chain) is rejected rather than recorded — otherwise a race between two
  // simultaneous approvals would skip steps.
  if (action !== "submitted" && stepIndex !== proj.approvalCurrent) {
    return NextResponse.json(
      { error: `This step is no longer the active one. Current step: ${APPROVAL_CHAIN[proj.approvalCurrent].name}` },
      { status: 409 },
    );
  }

  // ── Record the action ─────────────────────────────────────────────
  const approvalId = crypto.randomUUID();
  await db.insert(projectApproval).values({
    id: approvalId,
    projectId: proj.id,
    stepIndex,
    step: step.name,
    action,
    actorId: actor.id,
    note: body.note?.trim() || null,
  });

  // ── Advance chain on approve ──────────────────────────────────────
  // Atomic optimistic check: UPDATE only succeeds when the chain is still at
  // the step this approval acts on. Two simultaneous approvals at the same
  // step → exactly one wins; the loser's UPDATE affects 0 rows and we tell
  // the client the step already advanced (no need to delete the inserted
  // history row separately — it belongs to a lost race and is dropped below).
  const nextStepIndex = Math.min(stepIndex + 1, APPROVAL_CHAIN.length - 1);
  if (action === "approved") {
    // `returning()` on an UPDATE that matched 0 rows yields an empty array —
    // the atomic "did anyone else win this step?" signal.
    const [advanced] = await db
      .update(project)
      .set({ approvalCurrent: nextStepIndex, updatedAt: new Date() })
      .where(and(eq(project.id, proj.id), eq(project.approvalCurrent, stepIndex)))
      .returning({ id: project.id });
    if (!advanced) {
      // Someone else advanced past this step between our read and this write.
      // The history row above belongs to a lost race — drop it so the chain
      // never shows a phantom "approved" for a step that never advanced.
      await db.delete(projectApproval).where(eq(projectApproval.id, approvalId));
      return NextResponse.json(
        { error: `This step was already approved by someone else. Current step: ${APPROVAL_CHAIN[proj.approvalCurrent].name}` },
        { status: 409 },
      );
    }
  }

  // ── Notify next approver ──────────────────────────────────────────
  // Only on "approved" and only when there IS a next step.
  if (action === "approved" && stepIndex < APPROVAL_CHAIN.length - 1) {
    const nextStep = APPROVAL_CHAIN[nextStepIndex];
    const nextReviewerRole = nextStep.reviewer;

    if (nextReviewerRole !== "—") {
      // Find all team members with the next reviewer role who are on this project.
      const nextReviewers = await db
        .select({ id: teamMember.id, name: teamMember.name, email: teamMember.email })
        .from(teamMember)
        .innerJoin(
          projectMember,
          eq(teamMember.id, projectMember.teamMemberId),
        )
        .where(
          and(
            eq(projectMember.projectId, proj.id),
            eq(teamMember.role, nextReviewerRole),
            eq(teamMember.status, "Active"),
          ),
        );

      const projectUrl = `/projects/${proj.id}?tab=approvals`;
      const dateRange = `${proj.startDate} – ${proj.endDate}`;
      const notifTitle = `Approval needed: ${proj.name}`;
      const notifBody = `${actor.name} (${actor.role}) approved "${step.name}". Your review is needed at "${nextStep.name}". Status: ${proj.status}. Timeline: ${dateRange}.`;

      for (const reviewer of nextReviewers) {
        // In-app notification
        createNotification(reviewer.id, notifTitle, notifBody, projectUrl).catch(() => {});

        // Email (fire-and-forget, don't block the response)
        sendApprovalEmail({
          to: reviewer.email,
          reviewerName: reviewer.name,
          projectName: proj.name,
          projectStatus: proj.status,
          projectStart: proj.startDate,
          projectEnd: proj.endDate,
          actorName: actor.name,
          nextStep: nextStep.name,
          projectUrl,
        }).catch(() => {});
      }
    }
  }

  return NextResponse.json({ ok: true, step: step.name, action }, { status: 201 });
}
