import type { Employee } from "@/types";

export const employees: Employee[] = [
  { id: "ada", name: "Ada Monroe", email: "ada@studio.co", role: "Admin", status: "Active", lastActive: "Today", initials: "AM", tone: "accent" },
  { id: "jonas", name: "Jonas Weber", email: "jonas@studio.co", role: "Manager", status: "Active", lastActive: "Yesterday", initials: "JW", tone: "sage" },
  { id: "priya", name: "Priya Nair", email: "priya@studio.co", role: "Member", status: "Active", lastActive: "2 days ago", initials: "PN", tone: "slate" },
  { id: "lena", name: "Lena Fischer", email: "lena@studio.co", role: "Manager", status: "Active", lastActive: "1 hour ago", initials: "LF", tone: "sage" },
  { id: "tom", name: "Tom Hargreaves", email: "tom@studio.co", role: "Member", status: "Invited", lastActive: "—", initials: "TH", tone: "accent" },
  { id: "diego", name: "Diego Santos", email: "diego@studio.co", role: "Member", status: "Suspended", lastActive: "3 weeks ago", initials: "DS", tone: "danger" },
];
