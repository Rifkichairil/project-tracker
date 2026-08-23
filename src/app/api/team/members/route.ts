import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { randomBytes } from "crypto";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { sendInviteEmail } from "@/lib/mail";
import { db } from "@/db";
import { teamMember } from "@/db/schema";

function generateInviteCode() {
  // 8 chars from a digit-friendly alphabet — easy to read over the phone.
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(8);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const members = await db.select().from(teamMember);
  return NextResponse.json({ members });
}

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json()) as { name?: string; email?: string; role?: string };
  const name = body.name?.trim();
  const email = body.email?.trim().toLowerCase();
  if (!name || !email) {
    return NextResponse.json({ error: "Name and email are required" }, { status: 400 });
  }

  const existing = await db
    .select({ id: teamMember.id })
    .from(teamMember)
    .where(eq(teamMember.email, email))
    .limit(1);
  if (existing.length > 0) {
    return NextResponse.json({ error: "A member with this email already exists" }, { status: 409 });
  }

  const inviteCode = generateInviteCode();
  const [member] = await db
    .insert(teamMember)
    .values({
      id: crypto.randomUUID(),
      name,
      email,
      role: body.role ?? "Team",
      status: "Invited",
      inviteCode,
      invitedAt: new Date(),
    })
    .returning();

  // Email is best-effort — the member row exists and the admin still sees the
  // code in the sent-dialog, so a mailer outage must not fail the invite.
  let emailSent = false;
  try {
    await sendInviteEmail({ to: email, name, code: inviteCode });
    emailSent = true;
  } catch (err) {
    console.error("invite email failed:", err);
  }

  return NextResponse.json({ member, emailSent }, { status: 201 });
}
