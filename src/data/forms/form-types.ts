// Draft Forms Types

export type FormStatus = "ready" | "generating" | "error";

export type FormType =
  | "tic"
  | "questionnaire"
  | "paystub"
  | "ssa-award-letter"
  | "gift-affidavit"
  | "asset-certification"
  | "email-correspondence"
  | "voe-form"
  | "gift-letter-form";

export type FormCategory = "lihtc-rightsource" | "supporting-evidence" | "third-party-verification";

export interface DraftForm {
  id: string;
  type: FormType;
  name: string;
  applicant: string;
  description: string;
  status: FormStatus;
  category?: FormCategory;
  pdfBlob?: Blob;
  pdfUrl?: string;
  errorMessage?: string;
}

export interface HouseholdMember {
  id: string;
  name: string;
  role: "Head" | "Co-Head" | "Dependent" | "Other Adult";
  dateOfBirth: string;
  ssnLast4: string;
  relationship?: string;
}

export interface IncomeSource {
  id: string;
  memberId: string;
  memberName: string;
  type: "employment" | "social-security" | "child-support" | "cash-gifts" | "pension" | "other";
  source: string;
  monthlyAmount: number;
  annualAmount: number;
  startDate?: string;
  employer?: string;
  position?: string;
  payFrequency?: "weekly" | "bi-weekly" | "semi-monthly" | "monthly";
  giftGiver?: string;
  giftGiverRelationship?: string;
}

export interface Asset {
  id: string;
  memberId: string;
  memberName: string;
  type: "savings" | "checking" | "investment" | "retirement" | "other";
  institution: string;
  accountNumber?: string;
  currentValue: number;
  annualIncome?: number;
}

export interface HouseholdData {
  certificationId: string;
  propertyName: string;
  unitNumber: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  program: string;
  amiLevel: string;
  certificationType: string;
  effectiveDate: string;
  tenantRent: number;
  utilityAllowance: number;
  totalTenantPayment: number;
  members: HouseholdMember[];
  incomeSources: IncomeSource[];
  assets: Asset[];
  totalAnnualIncome: number;
  totalAssetValue: number;
  // Rent change fields for utility allowance adjustments
  maxGrossRent?: number;            // HUD limit for unit (AMI-based)
  priorUtilityAllowance?: number;
  newUtilityAllowance?: number;     // 2025 PHA-published UA
  maxTenantRent?: number;           // maxGrossRent - newUtilityAllowance
  projectedRentChange?: number;     // negative = reduction required
  rentChangeRequired?: boolean;     // true if current rent exceeds max
}

// Garcia household data for certification 489
export const garciaHouseholdData: HouseholdData = {
  certificationId: "489",
  propertyName: "Riverside Commons",
  unitNumber: "215",
  address: "1500 Riverside Drive",
  city: "Philadelphia",
  state: "PA",
  zip: "19103",
  program: "Section 8 PBRA",
  amiLevel: "60%",
  certificationType: "Annual Recertification",
  effectiveDate: "Mar 01, 2025",
  tenantRent: 850.00,
  utilityAllowance: 155.00,
  totalTenantPayment: 1005.00,
  members: [
    {
      id: "1",
      name: "Riccardo Garcia",
      role: "Head",
      dateOfBirth: "01/15/1990",
      ssnLast4: "1234",
    },
    {
      id: "2",
      name: "Maria Garcia",
      role: "Co-Head",
      dateOfBirth: "05/22/1992",
      ssnLast4: "5678",
      relationship: "Spouse",
    },
  ],
  incomeSources: [
    {
      id: "inc-1",
      memberId: "1",
      memberName: "Riccardo Garcia",
      type: "employment",
      source: "City of Philadelphia",
      monthlyAmount: 3539.58,
      annualAmount: 42475,
      employer: "City of Philadelphia",
      position: "Administrative Assistant",
      payFrequency: "bi-weekly",
    },
    {
      id: "inc-2",
      memberId: "1",
      memberName: "Riccardo Garcia",
      type: "social-security",
      source: "Social Security Administration",
      monthlyAmount: 1200,
      annualAmount: 14400,
    },
    {
      id: "inc-3",
      memberId: "2",
      memberName: "Maria Garcia",
      type: "cash-gifts",
      source: "Rosa Martinez (mother)",
      monthlyAmount: 300,
      annualAmount: 3600,
      giftGiver: "Rosa Martinez",
      giftGiverRelationship: "Mother",
    },
    {
      id: "inc-4",
      memberId: "2",
      memberName: "Maria Garcia",
      type: "employment",
      source: "Target",
      monthlyAmount: 800,
      annualAmount: 9600,
      employer: "Target",
      position: "Sales Associate (Part-Time)",
      payFrequency: "bi-weekly",
      startDate: "10/15/2024",
    },
  ],
  assets: [
    {
      id: "asset-1",
      memberId: "1",
      memberName: "Riccardo Garcia",
      type: "savings",
      institution: "First National Bank",
      currentValue: 3500,
      annualIncome: 12,
    },
  ],
  totalAnnualIncome: 70075,
  totalAssetValue: 3500,
  // Rent change data for 2025 utility allowance increase
  maxGrossRent: 1005,               // 60% AMI, 2BR limit
  priorUtilityAllowance: 155,       // 2024 UA
  newUtilityAllowance: 175,         // 2025 UA (+$20 increase)
  maxTenantRent: 830,               // $1,005 - $175
  projectedRentChange: -20,         // Must reduce by $20
  rentChangeRequired: true,         // Required per HUD 4350.3 §7-7 (utility allowance change)
};
