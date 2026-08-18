import type { AvatarRef, Task, TaskDetail } from "@/types";

export const tasks: Task[] = [
  { id: "tsk-101", title: "Mobile homepage polish", priority: "Medium", due: "Due Dec 2", pic: "Priya N.", picRef: { initials: "PN", tone: "slate" }, teamSize: 2, column: "backlog" },
  { id: "tsk-102", title: "Print spec review", priority: "Low", due: "Due Dec 10", pic: "Lena F.", picRef: { initials: "LF", tone: "danger" }, teamSize: 1, column: "backlog" },
  { id: "tsk-103", title: "Component library docs", priority: "Medium", due: "Due Nov 22", pic: "Jonas W.", picRef: { initials: "JW", tone: "sage" }, teamSize: 3, column: "todo" },
  { id: "tsk-105", title: "Hero animation", priority: "High", due: "Due Nov 25", pic: "Ada M.", picRef: { initials: "AM", tone: "accent" }, teamSize: 2, column: "todo" },
  { id: "tsk-104", title: "Wireframe v2", priority: "High", due: "Due Nov 18", pic: "Jonas W.", picRef: { initials: "JW", tone: "sage" }, teamSize: 2, column: "in-progress" },
  { id: "tsk-106", title: "Brand illustration set", priority: "High", due: "Due Nov 20", pic: "Ada M.", picRef: { initials: "AM", tone: "accent" }, teamSize: 3, column: "in-progress" },
  { id: "tsk-107", title: "Copywriting pass", priority: "Medium", due: "Due Nov 19", pic: "Priya N.", picRef: { initials: "PN", tone: "slate" }, teamSize: 1, column: "in-progress" },
  { id: "tsk-108", title: "Project kickoff", priority: "Low", due: "Due Oct 14", pic: "Ada M.", picRef: { initials: "AM", tone: "accent" }, teamSize: 4, column: "done" },
  { id: "tsk-109", title: "Design audit", priority: "Medium", due: "Due Oct 28", pic: "Jonas W.", picRef: { initials: "JW", tone: "sage" }, teamSize: 2, column: "done" },
];

type Member = { ref: AvatarRef; name: string; role: string };

const MEMBERS: Record<string, Member> = {
  JW: { ref: { initials: "JW", tone: "sage" }, name: "Jonas Weber", role: "Manager" },
  AM: { ref: { initials: "AM", tone: "accent" }, name: "Ada Monroe", role: "Admin" },
  PN: { ref: { initials: "PN", tone: "slate" }, name: "Priya Nair", role: "Member" },
  LF: { ref: { initials: "LF", tone: "danger" }, name: "Lena Fischer", role: "Member" },
  DS: { ref: { initials: "DS", tone: "neutral" }, name: "Diego Santos", role: "Member" },
};

function team(pic: string, selected: string[]): TaskDetail["team"] {
  const order = [pic, ...selected, ...Object.keys(MEMBERS).filter((k) => k !== pic && !selected.includes(k))];
  return order.map((key) => {
    const { ref, name, role } = MEMBERS[key];
    return { ref, name, role, isPic: key === pic, selected: key === pic || selected.includes(key) };
  });
}

function detail(task: Task, extra: Omit<TaskDetail, keyof Task>): TaskDetail {
  return { ...task, ...extra };
}

export const taskDetails: Record<string, TaskDetail> = {
  "tsk-101": detail(tasks[0], {
    status: "Backlog",
    created: "Nov 30",
    dueFull: "Dec 2, 2024",
    description: "Final polish pass on the mobile homepage — spacing, type scale, and edge-to-edge breakpoints.",
    comments: [
      { author: "Priya Nair", initials: "PN", tone: "slate", time: "1 d ago", text: "QA notes from last week's device testing are collected." },
    ],
    team: team("PN", ["JW"]),
  }),
  "tsk-102": detail(tasks[1], {
    status: "Backlog",
    created: "Dec 1",
    dueFull: "Dec 10, 2024",
    description: "Review the print specifications for the packaging proofs before they go to the vendor.",
    comments: [
      { author: "Lena Fischer", initials: "LF", tone: "danger", time: "2 d ago", text: "Proofs received — checking bleed, color profiles, and fold lines." },
    ],
    team: team("LF", []),
  }),
  "tsk-103": detail(tasks[2], {
    status: "To do",
    created: "Nov 14",
    dueFull: "Nov 22, 2024",
    description: "Document the component library — usage guidelines, anatomy, and code snippets for each component.",
    comments: [
      { author: "Jonas Weber", initials: "JW", tone: "sage", time: "3 d ago", text: "Outline approved — writing starts this week." },
    ],
    team: team("JW", ["PN", "AM"]),
  }),
  "tsk-105": detail(tasks[3], {
    status: "To do",
    created: "Nov 15",
    dueFull: "Nov 25, 2024",
    description: "Design the hero animation concept — easing, timing, and the reduced-motion fallback.",
    comments: [
      { author: "Ada Monroe", initials: "AM", tone: "accent", time: "4 h ago", text: "Two motion studies ready for the kickoff call." },
    ],
    team: team("AM", ["DS"]),
  }),
  "tsk-104": detail(tasks[4], {
    status: "In progress",
    created: "Nov 12",
    dueFull: "Nov 18, 2024",
    description: "Second pass on the homepage wireframes — incorporate the client feedback from the review call.",
    comments: [
      { author: "Jonas Weber", initials: "JW", tone: "sage", time: "2 h ago", text: "Second pass done — feedback incorporated. Ready for review." },
      { author: "Ada Monroe", initials: "AM", tone: "accent", time: "1 h ago", text: "Looks solid. Moving to build after sign-off." },
    ],
    team: [
      { ref: { initials: "JW", tone: "sage" }, name: "Jonas Weber", role: "Manager", isPic: true, selected: true },
      { ref: { initials: "PN", tone: "slate" }, name: "Priya Nair", role: "Member", isPic: false, selected: true },
      { ref: { initials: "AM", tone: "accent" }, name: "Ada Monroe", role: "Admin", isPic: false, selected: false },
      { ref: { initials: "LF", tone: "danger" }, name: "Lena Fischer", role: "Member", isPic: false, selected: false },
      { ref: { initials: "DS", tone: "neutral" }, name: "Diego Santos", role: "Member", isPic: false, selected: false },
    ],
  }),
  "tsk-106": detail(tasks[5], {
    status: "In progress",
    created: "Nov 10",
    dueFull: "Nov 20, 2024",
    description: "Illustration set for the brand refresh — line work, palette, and spot usage across touchpoints.",
    comments: [
      { author: "Ada Monroe", initials: "AM", tone: "accent", time: "5 h ago", text: "First three illustrations done — iterating on line weight." },
      { author: "Diego Santos", initials: "DS", tone: "neutral", time: "3 h ago", text: "Palette swatches uploaded to the shared drive." },
    ],
    team: team("AM", ["DS", "PN"]),
  }),
  "tsk-107": detail(tasks[6], {
    status: "In progress",
    created: "Nov 11",
    dueFull: "Nov 19, 2024",
    description: "Copywriting pass on all new pages — tone, clarity, and consistency with the brand voice.",
    comments: [
      { author: "Priya Nair", initials: "PN", tone: "slate", time: "1 d ago", text: "First draft done — feedback round is today." },
    ],
    team: team("PN", []),
  }),
  "tsk-108": detail(tasks[7], {
    status: "Done",
    created: "Oct 8",
    dueFull: "Oct 14, 2024",
    description: "Kickoff meeting, scope sign-off, and the team's working agreement.",
    comments: [
      { author: "Ada Monroe", initials: "AM", tone: "accent", time: "4 w ago", text: "Scope signed off — summary is in the shared doc." },
    ],
    team: team("AM", ["JW", "PN", "LF"]),
  }),
  "tsk-109": detail(tasks[8], {
    status: "Done",
    created: "Oct 20",
    dueFull: "Oct 28, 2024",
    description: "Audit of the existing design — component usage, inconsistencies, and quick wins.",
    comments: [
      { author: "Jonas Weber", initials: "JW", tone: "sage", time: "3 w ago", text: "Report delivered — 14 findings, 6 quick wins." },
    ],
    team: team("JW", ["AM"]),
  }),
};

export const taskDetail = taskDetails["tsk-104"];
