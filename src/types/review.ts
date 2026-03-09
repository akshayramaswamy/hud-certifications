// Review types for compliance review workflow

export type ReviewStatus = "draft" | "in_review" | "changes_requested" | "approved";
export type IssueSource = "internal" | "third-party" | "imported";
export type IssueStatus = "open" | "resolved";

// PDF location types for issue marking
export interface BoundingBox {
  x: number;      // % of page width (0-100)
  y: number;      // % of page height (0-100)
  width: number;  // % of page width
  height: number; // % of page height
}

export interface PDFLocation {
  documentId: string;
  documentName: string;
  pageNumber: number;
  boundingBox: BoundingBox;
}

export interface Comment {
  id: string;
  issueId: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface Issue {
  id: string;
  text: string;
  status: IssueStatus;
  source?: IssueSource;  // Optional, for analytics (not displayed in UI)
  createdAt: string;
  resolvedAt?: string;
  location?: PDFLocation;  // Optional PDF region
  comments: Comment[];  // Comment thread for Figma-like annotations
}

export interface ReviewState {
  certificationId: string;
  status: ReviewStatus;
  issues: Issue[];
}

// Display labels for review statuses
export const reviewStatusLabels: Record<ReviewStatus, string> = {
  draft: "Draft",
  in_review: "In Review",
  changes_requested: "Changes Requested",
  approved: "Approved",
};

// Colors for review status badges
export const reviewStatusColors: Record<ReviewStatus, { bg: string; text: string; border: string }> = {
  draft: {
    bg: "bg-muted",
    text: "text-muted-foreground",
    border: "border-border",
  },
  in_review: {
    bg: "bg-blue-500/10",
    text: "text-blue-600",
    border: "border-blue-500/30",
  },
  changes_requested: {
    bg: "bg-amber-500/10",
    text: "text-amber-600",
    border: "border-amber-500/30",
  },
  approved: {
    bg: "bg-status-new/10",
    text: "text-status-new",
    border: "border-status-new/30",
  },
};
