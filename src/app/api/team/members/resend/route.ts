import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { sendInviteEmail } from "@/lib/mail";
import { db } from "@/db";
import { teamMember } from "@/db/schema";

/**
 * Re-sends the invite email for an Invited member and refreshes invitedAt,
 * which resets the 24-hour validity window.
 */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json()) as { id?: string };
  if (!body.id) {
    return NextResponse.json({ error: "Member id is required" }, { status: 400 });
  }

  const rows = await db.select().from(teamMember).where(eq(teamMember.id, body.id)).limit(1);
  const member = rows[0];
  if (!member) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }
  if (member.status !== "Invited") {
    return NextResponse.json({ error: "This member has already activated their account" }, { status: 409 });
  }

  const invitedAt = new Date();
  try {
    await sendInviteEmail({ to: member.email, name: member.name, code: member.inviteCode });
  } catch (err) {
    console.error("invite email failed:", err);
    return NextResponse.json({ error: "Failed to send the invite email. Try again." }, { status: 502 });
  }

  // Only bump the timestamp once the send actually succeeded.
  await db.update(teamMember).set({ invitedAt, updatedAt: invitedAt }).where(eq(teamMember.id, member.id));

  return NextResponse.json({ ok: true });
}
