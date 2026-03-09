// ============================================================
// Section 8 PBRA Certification Types
// HUD Handbook 4350.3 — Project-Based Rental Assistance
// ============================================================

// --------------- Core Enumerations ---------------

export type CertificationType =
  | "Move-In Certification"
  | "Annual Recertification"
  | "Interim Recertification"
  | "Move-Out/Termination"
  | "Gross Rent Change";

export type CertificationStatus =
  | "Not Started"
  | "Certification Started"
  | "Submitted"
  | "Approved"
  | "Needs Correction"
  | "TRACS Pending"
  | "TRACS Accepted"
  | "TRACS Error";

/**
 * Notice types used in the certification timeline.
 * 120d/90d/60d/30d: advance notice milestones for annual recerts.
 * eiv: EIV monitoring / income discrepancy notice.
 * interim-trigger: notice triggering an interim recertification.
 */
export type NoticeType =
  | "120d"
  | "90d"
  | "60d"
  | "30d"
  | "eiv"
  | "interim-trigger";

/** TRACS (Tenant Rental Assistance Certification System) submission state */
export type TRACSStatus =
  | "Not Submitted"
  | "Pending"
  | "Accepted"
  | "Error"
  | "Resubmitted";

/** EIV (Enterprise Income Verification) review state */
export type EIVStatus =
  | "Not Started"
  | "Report Pulled"
  | "Reviewed"
  | "Discrepancies Resolved";

/** MAT record type sent to TRACS */
export type MATRecordType = "MAT10" | "MAT30" | "MAT15";

// --------------- Supporting Interfaces ---------------

export interface Tenant {
  name: string;
  isPrimary?: boolean;
  dateOfBirth?: string;
  isElderly?: boolean;    // age 62+ per HUD definition
  isDisabled?: boolean;
}

export interface CertificationNotice {
  type: NoticeType;
  sentDate: string;
}

/**
 * Total Tenant Payment breakdown per HUD 4350.3 §5-8.
 * TTP = max(30% adjusted monthly, 10% gross monthly, welfare rent, minimum rent).
 */
export interface TTPCalculation {
  annualGrossIncome: number;
  totalDeductions: number;
  adjustedAnnualIncome: number;
  monthlyAdjustedIncome: number;
  monthlyGrossIncome: number;
  thirtyPctAdjusted: number;
  tenPctGross: number;
  welfareRent: number;
  minimumRent: number;
  /** The final TTP — maximum of the four prongs */
  ttp: number;
}

/**
 * Housing Assistance Payment details.
 * HAP = Contract Rent − TTP (what HUD/owner pays).
 */
export interface HAPDetails {
  contractRent: number;
  ttp: number;
  hap: number;
  utilityAllowance: number;
  /** TTP − UA (never negative; if UA > TTP a utility reimbursement applies) */
  tenantRent: number;
  /** Amount owner pays tenant when UA > TTP */
  utilityReimbursement: number;
  /** contractRent + utilityAllowance — must not exceed comparable market rent */
  grossRent: number;
}

/**
 * TRACS submission record for a certification.
 */
export interface TRACSSubmission {
  status: TRACSStatus;
  recordType: MATRecordType;
  submissionDate?: string;
  batchProcessingDate?: string;
  acceptanceDate?: string;
  errorCodes: string[];
  resubmissionCount: number;
}

/**
 * EIV verification record for a tenant.
 */
export interface EIVRecord {
  status: EIVStatus;
  reportPulledDate?: string;
  reviewedDate?: string;
  discrepancies: Array<{
    type: string;
    reportedAmount: number;
    eivAmount: number;
    difference: number;
    resolved: boolean;
    resolvedDate?: string;
    resolvedBy?: string;
  }>;
}

// --------------- Main Certification Interface ---------------

export interface Certification {
  id: string;
  building: string;
  unit: string;
  tenants: Tenant[];

  /** Program(s) associated with this unit, e.g. ["Section 8 PBRA"] or ["Section 8 PBRA", "LIHTC 60%"] */
  programs: string[];

  /** HAP contract number from TRACS / HUD contract */
  hapContractNumber: string;

  certificationType: CertificationType;
  effectiveDate: string;
  certificationDueDate: string;
  status: CertificationStatus;
  notices: CertificationNotice[];
  progress: number; // 0–100

  lastApplicantTouch: string;
  lastAgentTouch: string;

  // --------------- Financial fields (PBRA-specific) ---------------

  /** Total Tenant Payment (30% of adjusted monthly income, or floor) */
  ttp: number;

  /** Tenant Rent = TTP − Utility Allowance (never < 0) */
  tenantRent: number;

  /** Housing Assistance Payment = Contract Rent − TTP */
  hap: number;

  /** Maximum rent per HAP contract */
  contractRent: number;

  /** Utility Allowance for the unit type */
  utilityAllowance: number;

  /** Gross Rent = Contract Rent + UA (must pass rent reasonableness test) */
  grossRent: number;

  // --------------- Income fields ---------------

  annualGrossIncome: number;
  adjustedAnnualIncome: number;

  // --------------- System status fields ---------------

  tracsStatus: TRACSStatus;
  tracsSubmission?: TRACSSubmission;

  eivStatus: EIVStatus;
  eivRecord?: EIVRecord;
}
