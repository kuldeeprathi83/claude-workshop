export type PermitStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "ESCALATED";

export interface Permit {
  id: string;
  tenantId: string;
  applicantId: string;
  applicantName: string;
  reviewerId?: string;
  permitNumber?: string;
  status: PermitStatus;
  propertyAddress: string;
  plotAreaSqm?: number;
  constructionType?: string;
  remarks?: string;
  submittedAt?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt: string;
}
