// One-off: seed the first admin. Usage:
//   node --env-file=.env scripts/seed-admin.mjs <name> <email> <password>
import { randomBytes, randomUUID } from "crypto";
import { neon } from "@neondatabase/serverless";
import { hashPassword } from "better-auth/crypto";

const [name, email, password] = process.argv.slice(2);
if (!name || !email || !password) {
  console.error("usage: node --env-file=.env scripts/seed-admin.mjs <name> <email> <password>");
  process.exit(1);
}

const sql = neon(process.env.DATABASE_URL);
const normalizedEmail = email.trim().toLowerCase();

const existingUser = await sql`SELECT id FROM "user" WHERE lower(email) = ${normalizedEmail} LIMIT 1`;
const existingMember = await sql`SELECT id FROM team_member WHERE lower(email) = ${normalizedEmail} LIMIT 1`;
if (existingUser.length > 0 || existingMember.length > 0) {
  console.error("user or team_member with this email already exists");
  process.exit(1);
}

const passwordHash = await hashPassword(password);
const userId = randomUUID();
await sql`
  INSERT INTO "user" (id, name, email, email_verified)
  VALUES (${userId}, ${name}, ${normalizedEmail}, true)
`;

await sql`
  INSERT INTO account (id, account_id, provider_id, user_id, password)
  VALUES (${randomUUID()}, ${userId}, 'credential', ${userId}, ${passwordHash})
`;

const memberId = randomUUID();
const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const inviteCode = Array.from(randomBytes(8), (b) => alphabet[b % alphabet.length]).join("");
await sql`
  INSERT INTO team_member (id, name, email, role, status, invite_code, invited_at, last_active_at, user_id)
  VALUES (${memberId}, ${name}, ${normalizedEmail}, 'Admin', 'Active', ${inviteCode}, now(), now(), ${userId})
`;

console.log(`admin seeded: ${normalizedEmail} (team_member.id=${memberId})`);
