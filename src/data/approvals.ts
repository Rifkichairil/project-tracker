// Approval chain + requests are also exported via projectDetail (src/data/projects.ts);
// this module is the single source for the chain metadata used by approvals-card.tsx.
import type { ApprovalRequest } from "@/types";
import { projectDetail } from "@/data/projects";

export const approvalChain = projectDetail.approvalChain;
export const approvalCurrent = projectDetail.approvalCurrent;
export const approvalRequests: ApprovalRequest[] = projectDetail.approvalRequests;
