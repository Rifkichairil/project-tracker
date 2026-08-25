import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { and, desc, eq, sql } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { notification, user } from "@/db/schema";

/** GET /api/notifications — list notifications for the current user (latest 50). */
export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(notification)
    .where(eq(notification.userId, session.user.id))
    .orderBy(desc(notification.createdAt))
    .limit(50);

  const unreadRow = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(notification)
    .where(and(eq(notification.userId, session.user.id), eq(notification.read, false)));

  return NextResponse.json({
    notifications: rows.map((r) => ({
      id: r.id,
      title: r.title,
      body: r.body,
      href: r.href,
      read: r.read,
      createdAt: r.createdAt.toISOString(),
    })),
    unreadCount: unreadRow[0]?.count ?? 0,
  });
}

/** POST /api/notifications — create a notification (server-side use). */
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    userId?: string;
    title?: string;
    body?: string;
    href?: string;
  };

  if (!body.userId || !body.title) {
    return NextResponse.json({ error: "userId and title are required" }, { status: 400 });
  }

  const [created] = await db
    .insert(notification)
    .values({
      id: crypto.randomUUID(),
      userId: body.userId,
      title: body.title,
      body: body.body ?? null,
      href: body.href ?? null,
    })
    .returning();

  return NextResponse.json({ notification: created }, { status: 201 });
}

/** PATCH /api/notifications — mark notification(s) as read. Body: { id } or { all: true }. */
export async function PATCH(request: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { id?: string; all?: boolean };

  if (body.all) {
    await db
      .update(notification)
      .set({ read: true })
      .where(and(eq(notification.userId, session.user.id), eq(notification.read, false)));
    return NextResponse.json({ ok: true });
  }

  if (!body.id) {
    return NextResponse.json({ error: "id or all is required" }, { status: 400 });
  }

  await db
    .update(notification)
    .set({ read: true })
    .where(and(eq(notification.id, body.id), eq(notification.userId, session.user.id)));

  return NextResponse.json({ ok: true });
}
