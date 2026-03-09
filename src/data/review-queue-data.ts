// Review Queue Data
// Mock data for compliance review queue assignments

export type ReviewStatus = "not_started" | "in_progress" | "completed";

export interface ReviewQueueItem {
  certificationId: string;
  householdName: string;
  building: string;
  unit: string;
  certificationType: string;
  effectiveDate: string;
  dueDate: string;
  assignedTo: string;
  reviewStatus: ReviewStatus;
  riskFlags: number;
  progress: number; // 0-100
}

export const reviewQueueItems: ReviewQueueItem[] = [
  {
    certificationId: "489",
    householdName: "Garcia",
    building: "Riverside Commons",
    unit: "215",
    certificationType: "Annual Recertification",
    effectiveDate: "Mar 01, 2025",
    dueDate: "Feb 28, 2025",
    assignedTo: "AR",
    reviewStatus: "in_progress",
    riskFlags: 2,
    progress: 65,
  },
  {
    certificationId: "502",
    householdName: "Prentice",
    building: "Riverside Commons",
    unit: "108",
    certificationType: "Annual Recertification",
    effectiveDate: "Apr 01, 2025",
    dueDate: "Mar 15, 2025",
    assignedTo: "AR",
    reviewStatus: "not_started",
    riskFlags: 1,
    progress: 0,
  },
  {
    certificationId: "517",
    householdName: "Williams",
    building: "Oakwood Terrace",
    unit: "304",
    certificationType: "Annual Recertification",
    effectiveDate: "Apr 01, 2025",
    dueDate: "Mar 20, 2025",
    assignedTo: "AR",
    reviewStatus: "not_started",
    riskFlags: 0,
    progress: 0,
  },
  {
    certificationId: "523",
    householdName: "Chen",
    building: "Oakwood Terrace",
    unit: "412",
    certificationType: "Initial Certification",
    effectiveDate: "Mar 15, 2025",
    dueDate: "Mar 10, 2025",
    assignedTo: "AR",
    reviewStatus: "not_started",
    riskFlags: 3,
    progress: 0,
  },
  {
    certificationId: "531",
    householdName: "Thompson",
    building: "Riverside Commons",
    unit: "322",
    certificationType: "Interim Recertification",
    effectiveDate: "Mar 01, 2025",
    dueDate: "Feb 25, 2025",
    assignedTo: "AR",
    reviewStatus: "completed",
    riskFlags: 0,
    progress: 100,
  },
  {
    certificationId: "540",
    householdName: "Davis",
    building: "Parkside Village",
    unit: "201",
    certificationType: "Annual Recertification",
    effectiveDate: "May 01, 2025",
    dueDate: "Apr 15, 2025",
    assignedTo: "AR",
    reviewStatus: "not_started",
    riskFlags: 1,
    progress: 0,
  },
];
