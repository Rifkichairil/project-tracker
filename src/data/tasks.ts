import type { Task, TaskDetail } from "@/types";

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

export const taskDetail: TaskDetail = {
  ...tasks.find((t) => t.id === "tsk-104")!,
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
};
