// Mock data for compliance review workflow — Section 8 PBRA
// HUD Handbook 4350.3 review issues: TTP errors, EIV discrepancies,
// missing consent forms, TRACS submission errors

import { ReviewState } from "@/types/review";

// Initial mock review state for certification #489 (Riccardo Garcia — Annual Recert)
export const mockReviewState: ReviewState = {
  certificationId: "489",
  status: "in_review",
  issues: [
    // ── Issue 1 ── TTP Calculation Error
    {
      id: "issue-1",
      text: "TTP calculation does not reflect mid-year $600 salary increase — adjusted annual income and TTP must be recalculated",
      status: "open",
      source: "internal",
      createdAt: "2026-01-28T10:00:00Z",
      location: {
        documentId: "tic",
        documentName: "Tenant Income Certification (HUD-50059)",
        pageNumber: 2,
        boundingBox: {
          x: 10,
          y: 45,
          width: 35,
          height: 8,
        },
      },
      comments: [
        {
          id: "comment-1",
          issueId: "issue-1",
          text: "Employer VOE received Jan 18, 2026 confirms $600 raise effective July 1, 2025. TTP must be updated from $624 to $630. HAP will decrease by $6/month — owner to be notified.",
          author: "Sarah Johnson",
          createdAt: "2026-01-28T11:30:00Z",
        },
      ],
    },

    // ── Issue 2 ── EIV Discrepancy (resolved)
    {
      id: "issue-2",
      text: "EIV wage discrepancy of $600 between reported annual income and HUD EIV system — now resolved via employer VOE",
      status: "resolved",
      source: "internal",
      createdAt: "2026-01-20T14:30:00Z",
      resolvedAt: "2026-01-28T09:15:00Z",
      location: {
        documentId: "tic",
        documentName: "Tenant Income Certification (HUD-50059)",
        pageNumber: 1,
        boundingBox: {
          x: 55,
          y: 38,
          width: 30,
          height: 6,
        },
      },
      comments: [
        {
          id: "comment-2",
          issueId: "issue-2",
          text: "EIV report pulled Jan 5, 2026. EIV shows $29,400; TIC reported $28,800. VOE from NYC DoF confirmed mid-year raise — discrepancy explained. Income corrected to $28,800 (annualized from Jan 1, 2026 effective date).",
          author: "John Smith",
          createdAt: "2026-01-28T09:10:00Z",
        },
      ],
    },

    // ── Issue 3 ── Missing HUD-9887 for co-head
    {
      id: "issue-3",
      text: "HUD-9887 / 9887-A consent forms not yet received from co-head Maria Garcia — EIV report cannot be pulled for co-head until consent is on file",
      status: "open",
      source: "third-party",
      createdAt: "2026-01-28T11:00:00Z",
      location: {
        documentId: "tic",
        documentName: "Tenant Income Certification (HUD-50059)",
        pageNumber: 1,
        boundingBox: {
          x: 15,
          y: 20,
          width: 50,
          height: 7,
        },
      },
      comments: [],
    },

    // ── Issue 4 ── TRACS submission HAP amount mismatch
    {
      id: "issue-4",
      text: "TRACS MAT30 record HAP amount ($526) does not match corrected HAP amount ($520) after TTP update — record must be corrected before resubmission",
      status: "open",
      source: "internal",
      createdAt: "2026-02-18T13:00:00Z",
      location: {
        documentId: "tic",
        documentName: "Tenant Income Certification (HUD-50059)",
        pageNumber: 2,
        boundingBox: {
          x: 60,
          y: 62,
          width: 25,
          height: 6,
        },
      },
      comments: [
        {
          id: "comment-4",
          issueId: "issue-4",
          text: "TRACS submission used pre-correction HAP of $526. After TTP adjustment to $630, HAP is $520. MAT30 record needs to be voided and resubmitted with corrected figures.",
          author: "John Smith",
          createdAt: "2026-02-18T13:30:00Z",
        },
      ],
    },

    // ── Issue 5 ── Utility allowance schedule not current
    {
      id: "issue-5",
      text: "Utility allowance schedule used in TIC ($118) is from 2024 — current 2026 approved schedule shows $125 for unit type 2BR/electric — grossRent must be recalculated",
      status: "open",
      source: "third-party",
      createdAt: "2026-02-19T09:00:00Z",
      location: {
        documentId: "tic",
        documentName: "Tenant Income Certification (HUD-50059)",
        pageNumber: 2,
        boundingBox: {
          x: 10,
          y: 70,
          width: 45,
          height: 8,
        },
      },
      comments: [],
    },
  ],
};
