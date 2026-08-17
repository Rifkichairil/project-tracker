import type { Project, ProjectDetail } from "@/types";

export const projects: Project[] = [
  { id: "website-refresh", name: "Website refresh", client: "Acme Studio", fullTitle: "Acme Studio — Website refresh", dates: "Oct 14 – Dec 20", progress: 45, team: [{ initials: "AM", tone: "accent" }, { initials: "JW", tone: "sage" }, { initials: "PN", tone: "slate" }], teamMore: "+2", status: "On track" },
  { id: "brand-audit", name: "Brand audit", client: "Northwind Co.", fullTitle: "Northwind — Brand audit", dates: "Oct 7 – Oct 25", progress: 80, team: [{ initials: "AM", tone: "accent" }, { initials: "JW", tone: "sage" }], teamMore: "+1", status: "On track" },
  { id: "packaging", name: "Packaging", client: "Fern & Field", fullTitle: "Fern & Field — Packaging", dates: "Oct 21 – Nov 29", progress: 25, team: [{ initials: "AM", tone: "accent" }, { initials: "JW", tone: "sage" }, { initials: "PN", tone: "slate" }], teamMore: "+1", status: "At risk" },
  { id: "mobile-app", name: "Mobile app", client: "Harbor Labs", fullTitle: "Harbor — Mobile app", dates: "Sep 2 – Dec 12", progress: 70, team: [{ initials: "AM", tone: "accent" }, { initials: "JW", tone: "sage" }, { initials: "PN", tone: "slate" }], teamMore: "+3", status: "On hold" },
  { id: "design-system", name: "Design system", client: "Atlas Corp", fullTitle: "Atlas — Design system", dates: "Nov 4 – Feb 7", progress: 10, team: [{ initials: "AM", tone: "accent" }, { initials: "JW", tone: "sage" }], teamMore: "+2", status: "Planned" },
];

export const projectDetail: ProjectDetail = {
  ...projects[0],
  description: "Acme Studio — refresh the website, new pages, brand updates, and a component library.",
  manager: "Jonas Weber",
  deadline: "Dec 20, 2024",
  weeksLeft: "6 weeks left",
  tasksDone: 12,
  tasksTotal: 26,
  range: "Oct 14 – Dec 20, 2024 · 10 weeks",
  milestones: [
    { name: "Kickoff", date: "Oct 14", state: "done" },
    { name: "Design", date: "Nov 1", state: "done" },
    { name: "Build", date: "Nov 15", state: "current" },
    { name: "Launch", date: "Dec 20", state: "upcoming" },
  ],
  contributors: [
    { name: "Ada Monroe", role: "Admin", hours: "12 h", initials: "AM", tone: "accent" },
    { name: "Jonas Weber", role: "Project manager", hours: "38.5 h", initials: "JW", tone: "sage" },
    { name: "Priya Nair", role: "Member", hours: "21 h", initials: "PN", tone: "slate" },
  ],
  approvalsStatus: "Awaiting manager review",
  approvalChain: ["Submitted", "Coordinator", "Manager", "Archived"],
  approvalCurrent: 2,
  approvalRequests: [
    { id: "r1", title: "Time sheet · Week 42", sub: "Jonas Weber · submitted Oct 19", hours: "38.5 h", state: "pending" },
    { id: "r2", title: "Time sheet · Week 41", sub: "Priya Nair · approved Oct 18", hours: "38.5 h", state: "approved" },
  ],
};
