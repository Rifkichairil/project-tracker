// One-off: seed 10 Member-role team members + 5 demo projects with
// members, milestones and tasks. Idempotent per email/project name.
// Usage: node --env-file=.env scripts/seed-projects.mjs
import { randomBytes, randomUUID } from "crypto";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);
const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const inviteCode = () => Array.from(randomBytes(8), (b) => alphabet[b % alphabet.length]).join("");

// --- 10 Member-role teammates -------------------------------------------
const MEMBERS = [
  "Dewi Lestari", "Andi Pratama", "Fitri Handayani", "Rizky Ramadhan",
  "Maya Sari", "Agus Setiawan", "Nadia Putri", "Fajar Nugroho",
  "Intan Permata", "Yoga Prasetyo",
];

for (const name of MEMBERS) {
  const email = `${name.toLowerCase().replace(/\s+/g, ".")}@studio.co`;
  const existing = await sql`SELECT id FROM team_member WHERE lower(email) = ${email} LIMIT 1`;
  if (existing.length > 0) {
    console.log(`skip member: ${email}`);
    continue;
  }
  await sql`
    INSERT INTO team_member (id, name, email, role, status, invite_code, invited_at)
    VALUES (${randomUUID()}, ${name}, ${email}, 'Member', 'Active', ${inviteCode()}, now())
  `;
  console.log(`member: ${name} <${email}>`);
}

// Resolve member ids by email
const memberRows = await sql`SELECT id, email, name FROM team_member`;
const byEmail = Object.fromEntries(memberRows.map((m) => [m.email.toLowerCase(), m.id]));
const m = (email) => {
  const id = byEmail[email];
  if (!id) throw new Error(`missing member: ${email}`);
  return id;
};

// --- 5 demo projects -----------------------------------------------------
// [name, client, description, status, start, end, managerEmail, progress,
//  teamEmails[], milestones[name,due,completedAt|null][], tasks[title,priority,column,due,pic]]
const PROJECTS = [
  ["Website refresh", "Acme Studio", "Refresh the website — new pages, brand updates, and a component library.",
   "On track", "2026-10-14", "2026-12-20", "jonas@studio.co", 45,
   ["ada@studio.co", "jonas@studio.co", "priya@studio.co", "dewi.lestari@studio.co", "andi.pratama@studio.co", "fitri.handayani@studio.co"],
   [["Proposal", "2026-10-14", "2026-10-14"], ["Approval", "2026-10-21", "2026-10-22"], ["Planning", "2026-11-01", null],
    ["Execution", "2026-11-15", null], ["Completion", "2026-12-20", null]],
   [["Mobile homepage polish", "Medium", "backlog", "2026-12-02", "priya@studio.co"],
    ["Component library docs", "Medium", "todo", "2026-11-22", "jonas@studio.co"],
    ["Hero animation", "High", "todo", "2026-11-25", "ada@studio.co"],
    ["Wireframe v2", "High", "in-progress", "2026-11-18", "jonas@studio.co"],
    ["Project kickoff", "Low", "done", "2026-10-14", "ada@studio.co"],
    ["Design audit", "Medium", "done", "2026-10-28", "jonas@studio.co"]]],

  ["Brand audit", "Northwind Co.", "A focused audit of the brand's identity, messaging, and visual consistency.",
   "On track", "2026-10-07", "2026-10-25", "jonas@studio.co", 80,
   ["ada@studio.co", "jonas@studio.co", "rizky.ramadhan@studio.co", "maya.sari@studio.co"],
   [["Proposal", "2026-10-07", "2026-10-07"], ["Approval", "2026-10-10", "2026-10-10"], ["Planning", "2026-10-14", "2026-10-14"],
    ["Execution", "2026-10-18", null], ["Completion", "2026-10-25", null]],
   [["Visual identity review", "High", "in-progress", "2026-10-20", "ada@studio.co"],
    ["Messaging matrix", "Medium", "todo", "2026-10-22", "priya@studio.co"]]],

  ["Packaging", "Fern & Field", "Packaging concepts for the new product line — sketches to final print files.",
   "At risk", "2026-10-21", "2026-11-29", "jonas@studio.co", 25,
   ["ada@studio.co", "jonas@studio.co", "priya@studio.co", "agus.setiawan@studio.co", "nadia.putri@studio.co"],
   [["Proposal", "2026-10-21", "2026-10-21"], ["Approval", "2026-10-25", "2026-10-27"], ["Planning", "2026-11-08", null],
    ["Execution", "2026-11-22", null], ["Completion", "2026-11-29", null]],
   [["Dieline exploration", "High", "backlog", "2026-11-12", "priya@studio.co"],
    ["Print vendor quotes", "Low", "backlog", "2026-11-15", "dewi.lestari@studio.co"]]],

  ["Mobile app", "Harbor Labs", "A new mobile app for existing customers — discovery through release.",
   "On hold", "2026-09-02", "2026-12-12", "jonas@studio.co", 70,
   ["ada@studio.co", "jonas@studio.co", "priya@studio.co", "fajar.nugroho@studio.co", "intan.permata@studio.co", "yoga.prasetyo@studio.co"],
   [["Proposal", "2026-09-02", "2026-09-03"], ["Approval", "2026-09-09", "2026-09-09"], ["Planning", "2026-10-01", "2026-10-05"],
    ["Execution", "2026-11-12", null], ["Completion", "2026-12-12", null]],
   [["Auth flow build", "High", "in-progress", "2026-11-30", "jonas@studio.co"],
    ["Push notification service", "Medium", "todo", "2026-12-05", "fajar.nugroho@studio.co"],
    ["App store assets", "Low", "backlog", "2026-12-08", "intan.permata@studio.co"]]],

  ["Design system", "Atlas Corp", "Shared component library and design tokens for design and engineering.",
   "Planned", "2026-11-04", "2027-02-07", "jonas@studio.co", 10,
   ["ada@studio.co", "jonas@studio.co", "nadia.putri@studio.co", "yoga.prasetyo@studio.co"],
   [["Proposal", "2026-11-04", null], ["Approval", "2026-11-18", null], ["Planning", "2026-12-16", null],
    ["Execution", "2027-01-06", null], ["Completion", "2027-02-07", null]],
   [["Token naming convention", "Medium", "backlog", "2026-11-20", "ada@studio.co"]]],
];

for (const [name, client, description, status, start, end, managerEmail, progress,
            teamEmails, milestones, tasks] of PROJECTS) {
  const existing = await sql`SELECT id FROM "project" WHERE lower(name) = ${name.toLowerCase()} LIMIT 1`;
  if (existing.length > 0) {
    console.log(`skip project: ${name}`);
    continue;
  }

  const projectId = randomUUID();
  await sql`
    INSERT INTO "project" (id, name, client, description, status, start_date, end_date, manager_id, progress)
    VALUES (${projectId}, ${name}, ${client}, ${description}, ${status}, ${start}, ${end}, ${m(managerEmail)}, ${progress})
  `;

  for (const email of [...new Set([managerEmail, ...teamEmails])]) {
    await sql`
      INSERT INTO project_member (id, project_id, team_member_id)
      VALUES (${randomUUID()}, ${projectId}, ${m(email)})
      ON CONFLICT DO NOTHING
    `;
  }

  let position = 0;
  for (const [msName, due, completedAt] of milestones) {
    await sql`
      INSERT INTO milestone (id, project_id, name, due_date, position, completed_at)
      VALUES (${randomUUID()}, ${projectId}, ${msName}, ${due}, ${position++}, ${completedAt})
    `;
  }

  position = 0;
  for (const [title, priority, column, due, pic] of tasks) {
    const taskId = randomUUID();
    await sql`
      INSERT INTO task (id, project_id, title, priority, "column", due_date, pic_id, position)
      VALUES (${taskId}, ${projectId}, ${title}, ${priority}, ${column}, ${due}, ${m(pic)}, ${position++})
    `;
    // PIC counts as a task assignee too.
    await sql`
      INSERT INTO task_member (id, task_id, team_member_id)
      VALUES (${randomUUID()}, ${taskId}, ${m(pic)})
      ON CONFLICT DO NOTHING
    `;
  }
  console.log(`project: ${name} (${teamEmails.length} members, ${milestones.length} milestones, ${tasks.length} tasks)`);
}
console.log("done");
