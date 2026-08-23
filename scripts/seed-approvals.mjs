// One-off: seed sample approval history for demo projects. Idempotent —
// skips projects that already have history rows.
// Usage: node --env-file=.env scripts/seed-approvals.mjs
import { randomUUID } from "crypto";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

const memberRows = await sql`SELECT id, email FROM team_member`;
const m = (email) => {
  const row = memberRows.find((r) => r.email === email);
  if (!row) throw new Error(`missing member: ${email}`);
  return row.id;
};

// [projectName, [stepIndex, step, action, actorEmail, minutesAgo, note?][]
const HISTORY = {
  "Website refresh": [
    [0, "Draft", "submitted", "priya@studio.co", 60 * 24 * 6, null],
    [1, "Submitted", "approved", "jonas@studio.co", 60 * 24 * 5, "Scope looks right for the timeline."],
    [2, "PM Review", "approved", "lena@studio.co", 60 * 24 * 4, null],
    [3, "Manager Review", "returned", "lena@studio.co", 60 * 24 * 3, "Please attach the revised estimate before Finance."],
    [2, "PM Review", "approved", "jonas@studio.co", 60 * 24 * 1, "Estimate attached."],
  ],
  "Mobile app": [
    [0, "Draft", "submitted", "priya@studio.co", 60 * 24 * 12, null],
    [1, "Submitted", "approved", "jonas@studio.co", 60 * 24 * 11, null],
    [2, "PM Review", "approved", "lena@studio.co", 60 * 24 * 10, null],
    [3, "Manager Review", "rejected", "rani@studio.co", 60 * 24 * 9, "Budget exceeds the quarterly cap — resubmit after re-planning."],
  ],
};

for (const [projectName, entries] of Object.entries(HISTORY)) {
  const existing = await sql`
    SELECT pa.id FROM project_approval pa
    JOIN project p ON p.id = pa.project_id
    WHERE lower(p.name) = ${projectName.toLowerCase()}
    LIMIT 1
  `;
  if (existing.length > 0) {
    console.log(`skip (has history): ${projectName}`);
    continue;
  }
  const proj = await sql`SELECT id FROM project WHERE lower(name) = ${projectName.toLowerCase()} LIMIT 1`;
  if (proj.length === 0) {
    console.log(`skip (no project): ${projectName}`);
    continue;
  }
  const projectId = proj[0].id;
  for (const [stepIndex, step, action, actorEmail, minutesAgo, note] of entries) {
    await sql`
      INSERT INTO project_approval (id, project_id, step_index, step, action, actor_id, note, created_at)
      VALUES (${randomUUID()}, ${projectId}, ${stepIndex}, ${step}, ${action}, ${m(actorEmail)}, ${note},
              now() - (${minutesAgo} || ' minutes')::interval)
    `;
  }
  console.log(`history: ${projectName} (${entries.length} entries)`);
}
console.log("done");
