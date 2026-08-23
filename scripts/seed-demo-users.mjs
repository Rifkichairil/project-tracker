// One-off: seed one Active demo user per role, password demo12345.
// Usage: node --env-file=.env scripts/seed-demo-users.mjs
import { randomBytes, randomUUID } from "crypto";
import { neon } from "@neondatabase/serverless";
import { hashPassword } from "better-auth/crypto";

const DEMO_PASSWORD = "demo12345";
const ROLES = [
  ["Ada Monroe", "ada@studio.co", "Admin"],
  ["Lena Fischer", "lena@studio.co", "Manager"],
  ["Jonas Weber", "jonas@studio.co", "Project Manager"],
  ["Priya Nair", "priya@studio.co", "Sales"],
  ["Rani Oktaviani", "rani@studio.co", "Finance"],
  ["Budi Santoso", "budi@studio.co", "General Manager"],
  ["Sari Wijaya", "sari@studio.co", "Direktur"],
];

const sql = neon(process.env.DATABASE_URL);
const passwordHash = await hashPassword(DEMO_PASSWORD);
const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

for (const [name, email, role] of ROLES) {
  const existing = await sql`SELECT id FROM team_member WHERE lower(email) = ${email} LIMIT 1`;
  if (existing.length > 0) {
    console.log(`skip (exists): ${email}`);
    continue;
  }

  const userId = randomUUID();
  await sql`
    INSERT INTO "user" (id, name, email, email_verified)
    VALUES (${userId}, ${name}, ${email}, true)
  `;
  await sql`
    INSERT INTO account (id, account_id, provider_id, user_id, password)
    VALUES (${randomUUID()}, ${userId}, 'credential', ${userId}, ${passwordHash})
  `;
  const inviteCode = Array.from(randomBytes(8), (b) => alphabet[b % alphabet.length]).join("");
  await sql`
    INSERT INTO team_member (id, name, email, role, status, invite_code, invited_at, last_active_at, user_id)
    VALUES (${randomUUID()}, ${name}, ${email}, ${role}, 'Active', ${inviteCode}, now(), now(), ${userId})
  `;
  console.log(`seeded: ${email} (${role})`);
}
console.log("done — password for all:", DEMO_PASSWORD);
