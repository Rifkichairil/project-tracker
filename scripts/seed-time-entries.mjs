// One-off: seed time sheet entries for the demo admin (ada@studio.co),
// spanning the last three weeks relative to today. Skips if she has any.
// Usage: node --env-file=.env scripts/seed-time-entries.mjs
import { randomUUID } from "crypto";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

const memberRows = await sql`SELECT id FROM team_member WHERE email='ada@studio.co' LIMIT 1`;
if (memberRows.length === 0) throw new Error("run scripts/seed-demo-users.mjs first (ada@studio.co missing)");
const memberId = memberRows[0].id;

const existing = await sql`SELECT count(*)::int AS n FROM time_entry WHERE member_id=${memberId}`;
if (existing[0].n > 0) {
  console.log(`skip — ada already has ${existing[0].n} entries`);
  process.exit(0);
}

const projects = await sql`SELECT id, name FROM project`;
const byName = Object.fromEntries(projects.map((p) => [p.name, p.id]));
const p = (name) => {
  const id = byName[name];
  if (!id) throw new Error(`missing project: ${name}`);
  return id;
};

const iso = (d) => d.toISOString().slice(0, 10);
const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return iso(d);
};

// [daysAgo, projectName, start, end, description, status]
const ROWS = [
  [0, "Website refresh", "09:00", "17:00", "Component build-out and page polish", "Submitted"],
  [1, "Mobile app", "10:00", "16:00", "Auth flow review with the team", "Submitted"],
  [2, "Brand audit", "09:00", "12:00", "Competitor research notes", "Draft"],
  [3, "Packaging", "13:00", "18:00", "Label concepts round two", "Draft"],
  [4, "Design system", "09:00", "11:30", "Token naming workshop prep", "Draft"],
  [7, "Website refresh", "09:00", "17:30", "Hero illustration review", "Approved"],
  [8, "Website refresh", "09:00", "17:00", "Wireframes for new pages", "Approved"],
  [9, "Mobile app", "09:30", "17:00", "Push notification spike", "Rejected"],
  [10, "Packaging", "14:00", "18:00", "Vendor call and print specs", "Draft"],
  [14, "Brand audit", "09:00", "15:00", "Messaging matrix draft", "Approved"],
  [15, "Mobile app", "09:00", "16:30", "Sprint planning support", "Approved"],
  [16, "Website refresh", "10:00", "14:00", "Kickoff alignment session", "Approved"],
];

for (const [ago, projectName, start, end, description, status] of ROWS) {
  const h1 = Number(start.slice(0, 2)) + Number(start.slice(3)) / 60;
  const h2 = Number(end.slice(0, 2)) + Number(end.slice(3)) / 60;
  await sql`
    INSERT INTO time_entry (id, project_id, member_id, work_date, hours, start_time, end_time, description, status)
    VALUES (${randomUUID()}, ${p(projectName)}, ${memberId}, ${daysAgo(ago)}, ${(h2 - h1).toFixed(1)}, ${start}, ${end}, ${description}, ${status})
  `;
}
console.log(`seeded ${ROWS.length} entries for ada@studio.co`);
