import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { teamMember } from "@/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
  },
  databaseHooks: {
    user: {
      create: {
        // Public sign-up is closed: the email must belong to a team_member
        // who has already redeemed their invite code (redeem flips the row to
        // Active). Requiring "Invited" here would let anyone with just an
        // invited person's email bypass the code entirely.
        before: async (user, ctx) => {
          if (ctx?.path !== "/sign-up/email") return;
          const rows = await db
            .select({ id: teamMember.id })
            .from(teamMember)
            .where(and(eq(teamMember.email, user.email.toLowerCase()), eq(teamMember.status, "Active"), isNull(teamMember.userId)))
            .limit(1);
          if (rows.length === 0) {
            throw new APIError("FORBIDDEN", {
              message: "Sign-up requires a valid invite from the Team module.",
            });
          }
        },
        // Link the freshly created auth account back to its team_member row.
        after: async (user) => {
          await db
            .update(teamMember)
            .set({ userId: user.id, lastActiveAt: new Date(), updatedAt: new Date() })
            .where(and(eq(teamMember.email, user.email.toLowerCase()), eq(teamMember.status, "Active"), isNull(teamMember.userId)));
        },
      },
    },
  },
});
