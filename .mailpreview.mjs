import { mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
const dir = mkdtempSync(join(tmpdir(), "mailpreview-"));
const { escapeHtml } = { escapeHtml: (s) => s }; // placeholder — built below
