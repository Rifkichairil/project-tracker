import type { Member } from "@/types";

export const teamMembers: Member[] = [
  { id: "ada", name: "Ada Monroe", email: "ada@studio.co", role: "Admin", status: "Active", lastActive: "Today", initials: "AM", tone: "accent" },
  { id: "jonas", name: "Jonas Weber", email: "jonas@studio.co", role: "Project Manager", status: "Active", lastActive: "Yesterday", initials: "JW", tone: "sage" },
  { id: "priya", name: "Priya Nair", email: "priya@studio.co", role: "Sales", status: "Active", lastActive: "2 days ago", initials: "PN", tone: "slate" },
  { id: "lena", name: "Lena Fischer", email: "lena@studio.co", role: "Manager", status: "Active", lastActive: "1 hour ago", initials: "LF", tone: "sage" },
  { id: "rani", name: "Rani Oktaviani", email: "rani@studio.co", role: "Finance", status: "Active", lastActive: "3 hours ago", initials: "RO", tone: "sage" },
  { id: "budi", name: "Budi Santoso", email: "budi@studio.co", role: "General Manager", status: "Active", lastActive: "Today", initials: "BS", tone: "slate" },
  { id: "sari", name: "Sari Wijaya", email: "sari@studio.co", role: "Direktur", status: "Active", lastActive: "Yesterday", initials: "SW", tone: "danger" },
  { id: "tom", name: "Tom Hargreaves", email: "tom@studio.co", role: "Sales", status: "Invited", lastActive: "—", initials: "TH", tone: "accent" },
  { id: "diego", name: "Diego Santos", email: "diego@studio.co", role: "Finance", status: "Suspended", lastActive: "3 weeks ago", initials: "DS", tone: "neutral" },
];
