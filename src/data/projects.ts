import type { Project, ProjectDetail } from "@/types";

export const projects: Project[] = [
  { id: "website-refresh", name: "Website refresh", client: "Acme Studio", fullTitle: "Acme Studio — Website refresh", dates: "Oct 14 – Dec 20", progress: 45, team: [{ initials: "AM", tone: "accent" }, { initials: "JW", tone: "sage" }, { initials: "PN", tone: "slate" }], teamMore: "+2", status: "On track" },
  { id: "brand-audit", name: "Brand audit", client: "Northwind Co.", fullTitle: "Northwind — Brand audit", dates: "Oct 7 – Oct 25", progress: 80, team: [{ initials: "AM", tone: "accent" }, { initials: "JW", tone: "sage" }], teamMore: "+1", status: "On track" },
  { id: "packaging", name: "Packaging", client: "Fern & Field", fullTitle: "Fern & Field — Packaging", dates: "Oct 21 – Nov 29", progress: 25, team: [{ initials: "AM", tone: "accent" }, { initials: "JW", tone: "sage" }, { initials: "PN", tone: "slate" }], teamMore: "+1", status: "At risk" },
  { id: "mobile-app", name: "Mobile app", client: "Harbor Labs", fullTitle: "Harbor — Mobile app", dates: "Sep 2 – Dec 12", progress: 70, team: [{ initials: "AM", tone: "accent" }, { initials: "JW", tone: "sage" }, { initials: "PN", tone: "slate" }], teamMore: "+3", status: "On hold" },
  { id: "design-system", name: "Design system", client: "Atlas Corp", fullTitle: "Atlas — Design system", dates: "Nov 4 – Feb 7", progress: 10, team: [{ initials: "AM", tone: "accent" }, { initials: "JW", tone: "sage" }], teamMore: "+2", status: "Planned" },
];

const APPROVAL_CHAIN = ["Submitted", "Coordinator", "Manager", "Archived"];

function detail(project: Project, extra: Omit<ProjectDetail, keyof Project>): ProjectDetail {
  return { ...project, ...extra };
}

export const projectDetails: Record<string, ProjectDetail> = {
  "website-refresh": detail(projects[0], {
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
    approvalChain: APPROVAL_CHAIN,
    approvalCurrent: 2,
    approvalRequests: [
      { id: "r1", title: "Time sheet · Week 42", sub: "Jonas Weber · submitted Oct 19", hours: "38.5 h", state: "pending" },
      { id: "r2", title: "Time sheet · Week 41", sub: "Priya Nair · approved Oct 18", hours: "34 h", state: "approved" },
    ],
  }),
  "brand-audit": detail(projects[1], {
    description: "Northwind Co. — a focused audit of the brand's identity, messaging, and visual consistency.",
    manager: "Jonas Weber",
    deadline: "Oct 25, 2024",
    weeksLeft: "1 week left",
    tasksDone: 8,
    tasksTotal: 10,
    range: "Oct 7 – Oct 25, 2024 · 3 weeks",
    milestones: [
      { name: "Kickoff", date: "Oct 7", state: "done" },
      { name: "Research", date: "Oct 14", state: "done" },
      { name: "Report", date: "Oct 18", state: "current" },
      { name: "Review", date: "Oct 25", state: "upcoming" },
    ],
    contributors: [
      { name: "Ada Monroe", role: "Admin", hours: "16 h", initials: "AM", tone: "accent" },
      { name: "Jonas Weber", role: "Project manager", hours: "24 h", initials: "JW", tone: "sage" },
    ],
    approvalsStatus: "Awaiting coordinator review",
    approvalChain: APPROVAL_CHAIN,
    approvalCurrent: 1,
    approvalRequests: [
      { id: "r1", title: "Time sheet · Week 41", sub: "Ada Monroe · submitted Oct 15", hours: "16 h", state: "pending" },
      { id: "r2", title: "Time sheet · Week 40", sub: "Jonas Weber · approved Oct 11", hours: "24 h", state: "approved" },
    ],
  }),
  packaging: detail(projects[2], {
    description: "Fern & Field — packaging concepts for the new product line, from sketches to final print files.",
    manager: "Jonas Weber",
    deadline: "Nov 29, 2024",
    weeksLeft: "3 weeks left",
    tasksDone: 7,
    tasksTotal: 28,
    range: "Oct 21 – Nov 29, 2024 · 6 weeks",
    milestones: [
      { name: "Kickoff", date: "Oct 21", state: "done" },
      { name: "Concepts", date: "Nov 8", state: "done" },
      { name: "Refine", date: "Nov 22", state: "current" },
      { name: "Finalize", date: "Nov 29", state: "upcoming" },
    ],
    contributors: [
      { name: "Ada Monroe", role: "Admin", hours: "9 h", initials: "AM", tone: "accent" },
      { name: "Jonas Weber", role: "Project manager", hours: "18.5 h", initials: "JW", tone: "sage" },
      { name: "Priya Nair", role: "Member", hours: "14 h", initials: "PN", tone: "slate" },
    ],
    approvalsStatus: "Awaiting manager review",
    approvalChain: APPROVAL_CHAIN,
    approvalCurrent: 2,
    approvalRequests: [
      { id: "r1", title: "Time sheet · Week 42", sub: "Priya Nair · submitted Oct 20", hours: "14 h", state: "pending" },
    ],
  }),
  "mobile-app": detail(projects[3], {
    description: "Harbor — a new mobile app for existing customers, from discovery through to release.",
    manager: "Jonas Weber",
    deadline: "Dec 12, 2024",
    weeksLeft: "4 weeks left",
    tasksDone: 21,
    tasksTotal: 30,
    range: "Sep 2 – Dec 12, 2024 · 15 weeks",
    milestones: [
      { name: "Kickoff", date: "Sep 2", state: "done" },
      { name: "Design", date: "Oct 1", state: "done" },
      { name: "Build", date: "Nov 12", state: "current" },
      { name: "Launch", date: "Dec 12", state: "upcoming" },
    ],
    contributors: [
      { name: "Ada Monroe", role: "Admin", hours: "41 h", initials: "AM", tone: "accent" },
      { name: "Jonas Weber", role: "Project manager", hours: "52 h", initials: "JW", tone: "sage" },
      { name: "Priya Nair", role: "Member", hours: "33 h", initials: "PN", tone: "slate" },
    ],
    approvalsStatus: "Awaiting manager review",
    approvalChain: APPROVAL_CHAIN,
    approvalCurrent: 2,
    approvalRequests: [
      { id: "r1", title: "Time sheet · Week 42", sub: "Priya Nair · submitted Oct 19", hours: "33 h", state: "pending" },
      { id: "r2", title: "Time sheet · Week 41", sub: "Ada Monroe · approved Oct 18", hours: "29 h", state: "approved" },
    ],
  }),
  "design-system": detail(projects[4], {
    description: "Atlas — a shared component library and design tokens for the design and engineering teams.",
    manager: "Jonas Weber",
    deadline: "Feb 7, 2025",
    weeksLeft: "12 weeks left",
    tasksDone: 2,
    tasksTotal: 20,
    range: "Nov 4 – Feb 7, 2025 · 14 weeks",
    milestones: [
      { name: "Kickoff", date: "Nov 4", state: "done" },
      { name: "Foundation", date: "Nov 18", state: "current" },
      { name: "Components", date: "Jan 6", state: "upcoming" },
      { name: "Rollout", date: "Feb 7", state: "upcoming" },
    ],
    contributors: [
      { name: "Ada Monroe", role: "Admin", hours: "6 h", initials: "AM", tone: "accent" },
      { name: "Jonas Weber", role: "Project manager", hours: "10.5 h", initials: "JW", tone: "sage" },
    ],
    approvalsStatus: "Submitted",
    approvalChain: APPROVAL_CHAIN,
    approvalCurrent: 0,
    approvalRequests: [
      { id: "r1", title: "Time sheet · Week 42", sub: "Jonas Weber · submitted Oct 21", hours: "10.5 h", state: "pending" },
    ],
  }),
};

export const projectDetail = projectDetails["website-refresh"];
