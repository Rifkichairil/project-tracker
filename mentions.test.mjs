// Runnable check for src/lib/mentions.ts (task-comment @Name parsing).
// Usage: node mentions.test.mjs
import { execSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const dir = mkdtempSync(join(tmpdir(), "mentions-"));
execSync(
  `npx tsc --module commonjs --target es2020 --skipLibCheck --outDir "${dir}/js" "src/lib/mentions.ts"`,
  { stdio: "inherit" },
);
const { extractMentions } = await import(`file://${dir.replace(/\\/g, "/")}/js/mentions.js`);

let failed = 0;
const assert = (name, cond) => { if (!cond) { console.log("FAIL  " + name); failed++; } };

const members = [
  { id: "m1", name: "Alice Tan" },
  { id: "m2", name: "Bob Tan" },
  { id: "m3", name: "Alice Tan" }, // duplicate name — must resolve once
];
const ids = (t) => extractMentions(t, members).map((m) => m.id);

assert("prefix match hits", ids("@Alice Tan please").join(",") === "m1");
assert("case-insensitive + multiple + dedupe", ids("cc @bob tan and @ALICE TAN").join(",") === "m1,m2");
assert("email @ ignored", ids("admin@example.com").length === 0);
assert("partial @ali rejected re @alice", ids("waiting on @ali").length === 0);
assert("longer name beats prefix", ids("@Alice T").length === 0);
assert("no mentions", ids("plain text").length === 0);
assert("mention at start", extractMentions("@Bob Tan hi", members).length === 1);

if (failed) { console.log(failed + " FAILED"); process.exit(1); }
console.log("mentions.test.mjs: ok");