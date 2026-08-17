import type { Entry } from "@/types";

export const entries: Entry[] = [
  { id: "e1", date: "Mon, Oct 14", project: "Acme Studio — Website refresh", description: "Wireframes and homepage copy", hours: "8.0 h", span: "09:00 – 17:00", status: "Submitted" },
  { id: "e2", date: "Tue, Oct 15", project: "Acme Studio — Website refresh", description: "Hero illustration review", hours: "8.5 h", span: "09:00 – 17:30", status: "Approved" },
  { id: "e3", date: "Tue, Oct 15", project: "Northwind — Brand audit", description: "Competitor research notes", hours: "1.0 h", span: "10:00 – 11:00", status: "Draft" },
  { id: "e4", date: "Wed, Oct 16", project: "Acme Studio — Website refresh", description: "Component build-out", hours: "8.0 h", span: "09:00 – 17:00", status: "Submitted" },
  { id: "e5", date: "Thu, Oct 17", project: "Fern & Field — Packaging", description: "Label concepts, round two", hours: "6.0 h", span: "13:00 – 19:00", status: "Draft" },
  { id: "e6", date: "Fri, Oct 18", project: "Fern & Field — Packaging", description: "Vendor call + print specs", hours: "4.0 h", span: "14:00 – 18:00", status: "Draft" },
];

export const weekSummary = {
  caption: "TOTAL THIS WEEK",
  total: "35.5 h",
  sub: "5 days logged · 2 submitted",
  period: "October 14 – 20, 2024",
  hours: [8, 9.5, 8, 6, 4, 0, 0], // M T W T F S S — Thursday (index 3) is the active day
  count: "6 entries",
  totalLabel: "35.5 h total",
};
