// Runable check for src/lib/board-order.ts (kanban drag/reorder logic).
// Usage: node board-order.test.mjs
import { execSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const dir = mkdtempSync(join(tmpdir(), "board-order-"));
execSync(
  `npx tsc --module commonjs --target es2020 --skipLibCheck --outDir "${dir}/js" "src/lib/board-order.ts"`,
  { stdio: "inherit" },
);
const { computeNextOrder } = await import(`file://${dir.replace(/\\/g, "/")}/js/board-order.js`);

let failed = 0;
const assert = (name, cond) => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}`);
  if (!cond) failed++;
};

// Project 56c56e9d real-ish state: t0,t1 -> todo; t2,t3 -> done.
const columnOfId = { t0: "todo", t1: "todo", t2: "done", t3: "done" };

// Case 1 (the bug): first-ever drop (order === null) of t1 from todo into done.
// Non-target columns (todo) must keep their remaining tasks — the old
// `empty`-baseline implementation emptied todo to [].
const r1 = computeNextOrder({ order: null, columnOfId, movingId: "t1", target: "done", targetIds: ["t2", "t3", "t1"] });
assert("todo keeps t0 after moving t1 to done (non-target col not emptied)", JSON.stringify(r1.todo) === JSON.stringify(["t0"]));
assert("done gets moved task appended", JSON.stringify(r1.done) === JSON.stringify(["t2", "t3", "t1"]));

// Case 2: moved task removed from its source column.
const r2 = computeNextOrder({ order: r1, columnOfId, movingId: "t2", target: "todo", targetIds: ["t0", "t1", "t2"] });
assert("done source column keeps remaining tasks after moving t2 out", JSON.stringify(r2.done) === JSON.stringify(["t3", "t1"]));

// Case 3: no-op reorder within same column keeps everything populated.
const r3 = computeNextOrder({ order: r1, columnOfId, movingId: "t2", target: "done", targetIds: ["t3", "t2", "t1"] });
assert("same-column reorder keeps all columns populated", JSON.stringify(r3.todo) === JSON.stringify(["t0"]) && JSON.stringify(r3.done) === JSON.stringify(["t3", "t2", "t1"]));

process.exit(failed ? 1 : 0);
