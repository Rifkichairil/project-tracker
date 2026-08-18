import type { Entry } from "@/types";

export const entries: Entry[] = [
  { id: "e1", date: "2024-10-14", project: "Acme Studio — Website refresh", description: "Wireframes and homepage copy", hours: "8.0 h", span: "09:00 – 17:00", status: "Submitted" },
  { id: "e2", date: "2024-10-15", project: "Acme Studio — Website refresh", description: "Hero illustration review", hours: "8.5 h", span: "09:00 – 17:30", status: "Approved" },
  { id: "e3", date: "2024-10-15", project: "Northwind — Brand audit", description: "Competitor research notes", hours: "1.0 h", span: "10:00 – 11:00", status: "Draft" },
  { id: "e4", date: "2024-10-16", project: "Acme Studio — Website refresh", description: "Component build-out", hours: "8.0 h", span: "09:00 – 17:00", status: "Submitted" },
  { id: "e5", date: "2024-10-17", project: "Fern & Field — Packaging", description: "Label concepts, round two", hours: "6.0 h", span: "13:00 – 19:00", status: "Draft" },
  { id: "e6", date: "2024-10-18", project: "Fern & Field — Packaging", description: "Vendor call + print specs", hours: "4.0 h", span: "14:00 – 18:00", status: "Draft" },
];

export const formatEntryDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }); // "Mon, Oct 14"

/** Derive week totals from the live entries so edits, adds, and deletes stay in sync. */
export function summarize(rows: Entry[]) {
  let total = 0;
  let submitted = 0;
  const perDay = [0, 0, 0, 0, 0, 0, 0]; // Mon-first, matches WeekChart
  const days = new Set<string>();

  for (const e of rows) {
    const h = Number.parseFloat(e.hours) || 0;
    total += h;
    perDay[(new Date(`${e.date}T00:00:00`).getDay() + 6) % 7] += h;
    if (h > 0) days.add(e.date);
    if (e.status === "Submitted") submitted += 1;
  }

  const fmt = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(1)}`;
  return {
    total: `${fmt(total)} h`,
    sub: `${days.size} days logged · ${submitted} submitted`,
    hours: perDay,
    count: `${rows.length} entries`,
    totalLabel: `${fmt(total)} h total`,
  };
}

export const weekSummary = {
  caption: "TOTAL THIS WEEK",
  period: "October 14 – 20, 2024",
};
