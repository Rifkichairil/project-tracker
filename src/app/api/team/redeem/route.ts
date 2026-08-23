import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { teamMember } from "@/db/schema";

/**
 * Redeems an invite code: marks the member Active so the Better Auth
 * user.create.before hook lets the matching email sign up. Called by the
 * sign-up form before authClient.signUp.email.
 */
export async function POST(request: Request) {
  const body = (await request.json()) as { code?: string; email?: string };
  const code = body.code?.trim().toUpperCase();
  const email = body.email?.trim().toLowerCase();
  if (!code || !email) {
    return NextResponse.json({ error: "Invite code and email are required" }, { status: 400 });
  }

  const rows = await db
    .select()
    .from(teamMember)
    .where(eq(teamMember.inviteCode, code))
    .limit(1);
  const member = rows[0];
  if (!member) {
    return NextResponse.json({ error: "Invalid invite code" }, { status: 404 });
  }
  if (member.email !== email) {
    return NextResponse.json({ error: "This invite code was issued to a different email" }, { status: 403 });
  }
  if (member.status !== "Invited") {
    return NextResponse.json({ error: "This invite has already been used" }, { status: 409 });
  }

  // Invites expire 24h after they were sent (invitedAt is refreshed on resend).
  const INVITE_TTL_MS = 24 * 60 * 60 * 1000;
  if (!member.invitedAt || Date.now() - member.invitedAt.getTime() > INVITE_TTL_MS) {
    return NextResponse.json(
      { error: "This invite code has expired. Ask your admin to resend it." },
      { status: 410 },
    );
  }

  await db
    .update(teamMember)
    .set({ status: "Active", lastActiveAt: new Date(), updatedAt: new Date() })
    .where(and(eq(teamMember.id, member.id), eq(teamMember.status, "Invited")));

  return NextResponse.json({ ok: true, name: member.name, role: member.role });
}
