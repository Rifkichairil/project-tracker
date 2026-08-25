import { db } from "@/db";
import { notification } from "@/db/schema";

/**
 * Create an in-app notification for a user.
 * Safe to call fire-and-forget from server-side API routes.
 */
export async function createNotification(
  userId: string,
  title: string,
  body?: string,
  href?: string,
) {
  await db.insert(notification).values({
    id: crypto.randomUUID(),
    userId,
    title,
    body: body ?? null,
    href: href ?? null,
  });
}
