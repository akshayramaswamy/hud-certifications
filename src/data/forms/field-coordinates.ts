// Field Coordinates for PDF Template Filling
// These coordinates define where data should be placed in blank field areas
// Coordinates are in PDF points (72 points = 1 inch) from bottom-left origin
// Y values are given from bottom of page (PDF coordinate system)

export interface FieldCoordinate {
  x: number;
  y: number;
  fontSize?: number;
  maxWidth?: number; // For text wrapping
}

export interface CoordinateMap {
  [fieldName: string]: FieldCoordinate;
}

// ============================================
// TIC (Tenant Income Certification) Coordinates
// Template: Tenant-Income-Certification-rev-9-2024 (1).pdf
// Page size: 612 x 792 (Letter)
// ============================================
export const TIC_COORDINATES: CoordinateMap = {
  // Part I - Property/Development Information (top of form)
  // These go in the blank line areas next to printed labels
  effectiveDate: { x: 480, y: 755, fontSize: 9 },
  propertyName: { x: 165, y: 722, fontSize: 9, maxWidth: 180 },
  unitNumber: { x: 480, y: 722, fontSize: 9 },
  address: { x: 165, y: 707, fontSize: 9, maxWidth: 180 },
  cityStateZip: { x: 400, y: 707, fontSize: 9, maxWidth: 150 },
  county: { x: 165, y: 692, fontSize: 9 },

  // Certification type checkboxes area
  certInitial: { x: 87, y: 663, fontSize: 9 },
  certRecert: { x: 87, y: 650, fontSize: 9 },
  certOther: { x: 87, y: 637, fontSize: 9 },

  // Set-aside info
  incomeLimit: { x: 480, y: 663, fontSize: 9 },

  // Part II - Household Composition table
  // Row entries (member1 = row 1, member2 = row 2, etc.)
  // Each row has columns: Last Name, First/MI, Relationship, DOB, FT Student, Last 4 SSN
  member1_name: { x: 60, y: 575, fontSize: 8, maxWidth: 130 },
  member1_relationship: { x: 200, y: 575, fontSize: 8 },
  member1_dob: { x: 280, y: 575, fontSize: 8 },
  member1_ftStudent: { x: 360, y: 575, fontSize: 8 },
  member1_ssn: { x: 440, y: 575, fontSize: 8 },

  member2_name: { x: 60, y: 561, fontSize: 8, maxWidth: 130 },
  member2_relationship: { x: 200, y: 561, fontSize: 8 },
  member2_dob: { x: 280, y: 561, fontSize: 8 },
  member2_ftStudent: { x: 360, y: 561, fontSize: 8 },
  member2_ssn: { x: 440, y: 561, fontSize: 8 },

  member3_name: { x: 60, y: 547, fontSize: 8, maxWidth: 130 },
  member3_relationship: { x: 200, y: 547, fontSize: 8 },
  member3_dob: { x: 280, y: 547, fontSize: 8 },
  member3_ftStudent: { x: 360, y: 547, fontSize: 8 },
  member3_ssn: { x: 440, y: 547, fontSize: 8 },

  member4_name: { x: 60, y: 533, fontSize: 8, maxWidth: 130 },
  member4_relationship: { x: 200, y: 533, fontSize: 8 },
  member4_dob: { x: 280, y: 533, fontSize: 8 },
  member4_ftStudent: { x: 360, y: 533, fontSize: 8 },
  member4_ssn: { x: 440, y: 533, fontSize: 8 },

  member5_name: { x: 60, y: 519, fontSize: 8, maxWidth: 130 },
  member5_relationship: { x: 200, y: 519, fontSize: 8 },
  member5_dob: { x: 280, y: 519, fontSize: 8 },
  member5_ftStudent: { x: 360, y: 519, fontSize: 8 },
  member5_ssn: { x: 440, y: 519, fontSize: 8 },

  member6_name: { x: 60, y: 505, fontSize: 8, maxWidth: 130 },
  member6_relationship: { x: 200, y: 505, fontSize: 8 },
  member6_dob: { x: 280, y: 505, fontSize: 8 },
  member6_ftStudent: { x: 360, y: 505, fontSize: 8 },
  member6_ssn: { x: 440, y: 505, fontSize: 8 },

  // Part III - Gross Annual Income table
  // Columns: Employment, SS/Pensions, Public Assistance, Other, Total
  income1_employment: { x: 150, y: 435, fontSize: 8 },
  income1_ss: { x: 230, y: 435, fontSize: 8 },
  income1_pa: { x: 310, y: 435, fontSize: 8 },
  income1_other: { x: 390, y: 435, fontSize: 8 },
  income1_total: { x: 470, y: 435, fontSize: 8 },

  income2_employment: { x: 150, y: 421, fontSize: 8 },
  income2_ss: { x: 230, y: 421, fontSize: 8 },
  income2_pa: { x: 310, y: 421, fontSize: 8 },
  income2_other: { x: 390, y: 421, fontSize: 8 },
  income2_total: { x: 470, y: 421, fontSize: 8 },

  // Total household income
  totalIncome: { x: 470, y: 380, fontSize: 9 },

  // Part IV - Asset Information
  totalAssets: { x: 470, y: 320, fontSize: 9 },
  assetImputed: { x: 470, y: 305, fontSize: 9 },

  // Part V - Rent Information
  tenantPaidRent: { x: 200, y: 240, fontSize: 9 },
  utilityAllowance: { x: 320, y: 240, fontSize: 9 },
  otherCharges: { x: 440, y: 240, fontSize: 9 },
  totalTenantPayment: { x: 200, y: 220, fontSize: 9 },
};

// ============================================
// Gift Affidavit Coordinates
// Template: Gift-Income-Verification-2024.pdf
// Page size: 612 x 792 (Letter)
// ============================================
export const GIFT_COORDINATES: CoordinateMap = {
  // Header property info (if present on template)
  propertyName: { x: 140, y: 730, fontSize: 10 },
  unitNumber: { x: 480, y: 730, fontSize: 10 },
  effectiveDate: { x: 140, y: 715, fontSize: 10 },

  // Section A - Donor Information (fill in blanks only)
  donorName: { x: 150, y: 640, fontSize: 10 },
  donorRelationship: { x: 220, y: 620, fontSize: 10 },
  donorAddress: { x: 150, y: 600, fontSize: 10, maxWidth: 350 },
  donorPhone: { x: 150, y: 580, fontSize: 10 },

  // Section B - Recipient Information
  recipientName: { x: 170, y: 510, fontSize: 10 },
  recipientAddress: { x: 150, y: 490, fontSize: 10, maxWidth: 350 },
  recipientUnit: { x: 150, y: 470, fontSize: 10 },

  // Section C - Gift Details
  giftAmountMonthly: { x: 200, y: 400, fontSize: 10 },
  giftAmountAnnual: { x: 420, y: 400, fontSize: 10 },
  giftFrequency: { x: 170, y: 380, fontSize: 10 },
  giftDuration: { x: 170, y: 360, fontSize: 10, maxWidth: 350 },

  // Checkbox for continuation
  willContinue: { x: 65, y: 340, fontSize: 10 },
};

// ============================================
// Household Eligibility Questionnaire Coordinates
// Template: Household-Eligibilty-Questionnaire-2024.pdf
// Page size: 612 x 792 (Letter)
// ============================================
export const QUESTIONNAIRE_COORDINATES: CoordinateMap = {
  // Header info
  propertyName: { x: 170, y: 735, fontSize: 10 },
  unitNumber: { x: 480, y: 735, fontSize: 10 },
  effectiveDate: { x: 170, y: 720, fontSize: 10 },
  certificationType: { x: 480, y: 720, fontSize: 10 },

  // Household members section - names only (data in blank spaces)
  member1: { x: 80, y: 640, fontSize: 9, maxWidth: 150 },
  member1_role: { x: 250, y: 640, fontSize: 9 },
  member1_dob: { x: 380, y: 640, fontSize: 9 },

  member2: { x: 80, y: 622, fontSize: 9, maxWidth: 150 },
  member2_role: { x: 250, y: 622, fontSize: 9 },
  member2_dob: { x: 380, y: 622, fontSize: 9 },

  member3: { x: 80, y: 604, fontSize: 9, maxWidth: 150 },
  member3_role: { x: 250, y: 604, fontSize: 9 },
  member3_dob: { x: 380, y: 604, fontSize: 9 },

  member4: { x: 80, y: 586, fontSize: 9, maxWidth: 150 },
  member4_role: { x: 250, y: 586, fontSize: 9 },
  member4_dob: { x: 380, y: 586, fontSize: 9 },

  // Income questions - YES/NO checkmarks (position for the X mark)
  q1_employment_yes: { x: 490, y: 520, fontSize: 10 },
  q1_employment_no: { x: 530, y: 520, fontSize: 10 },

  q2_socialSecurity_yes: { x: 490, y: 498, fontSize: 10 },
  q2_socialSecurity_no: { x: 530, y: 498, fontSize: 10 },

  q3_childSupport_yes: { x: 490, y: 476, fontSize: 10 },
  q3_childSupport_no: { x: 530, y: 476, fontSize: 10 },

  q4_cashGifts_yes: { x: 490, y: 454, fontSize: 10 },
  q4_cashGifts_no: { x: 530, y: 454, fontSize: 10 },

  q5_pension_yes: { x: 490, y: 432, fontSize: 10 },
  q5_pension_no: { x: 530, y: 432, fontSize: 10 },

  q6_otherIncome_yes: { x: 490, y: 410, fontSize: 10 },
  q6_otherIncome_no: { x: 530, y: 410, fontSize: 10 },

  // Asset questions
  q7_hasAssets_yes: { x: 490, y: 350, fontSize: 10 },
  q7_hasAssets_no: { x: 530, y: 350, fontSize: 10 },

  q8_assetsUnder5k_yes: { x: 490, y: 328, fontSize: 10 },
  q8_assetsUnder5k_no: { x: 530, y: 328, fontSize: 10 },

  q9_disposed_yes: { x: 490, y: 306, fontSize: 10 },
  q9_disposed_no: { x: 530, y: 306, fontSize: 10 },

  // Total assets field
  totalAssets: { x: 200, y: 280, fontSize: 10 },
};

// ============================================
// Under $5,000 Asset Certification Coordinates
// Template: Under-5000-Asset-Certification.pdf
// Page size: 612 x 792 (Letter)
// ============================================
export const ASSET_CERT_COORDINATES: CoordinateMap = {
  // Property info header
  propertyName: { x: 170, y: 705, fontSize: 10 },
  unitNumber: { x: 480, y: 705, fontSize: 10 },
  address: { x: 140, y: 685, fontSize: 10, maxWidth: 300 },
  effectiveDate: { x: 480, y: 685, fontSize: 10 },

  // Household members table - data cells only
  member1_name: { x: 90, y: 600, fontSize: 9, maxWidth: 120 },
  member1_relationship: { x: 240, y: 600, fontSize: 9 },
  member1_dob: { x: 360, y: 600, fontSize: 9 },
  member1_ssn: { x: 470, y: 600, fontSize: 9 },

  member2_name: { x: 90, y: 582, fontSize: 9, maxWidth: 120 },
  member2_relationship: { x: 240, y: 582, fontSize: 9 },
  member2_dob: { x: 360, y: 582, fontSize: 9 },
  member2_ssn: { x: 470, y: 582, fontSize: 9 },

  member3_name: { x: 90, y: 564, fontSize: 9, maxWidth: 120 },
  member3_relationship: { x: 240, y: 564, fontSize: 9 },
  member3_dob: { x: 360, y: 564, fontSize: 9 },
  member3_ssn: { x: 470, y: 564, fontSize: 9 },

  member4_name: { x: 90, y: 546, fontSize: 9, maxWidth: 120 },
  member4_relationship: { x: 240, y: 546, fontSize: 9 },
  member4_dob: { x: 360, y: 546, fontSize: 9 },
  member4_ssn: { x: 470, y: 546, fontSize: 9 },

  // Asset listing table - data cells only
  asset1_member: { x: 70, y: 460, fontSize: 9 },
  asset1_type: { x: 190, y: 460, fontSize: 9 },
  asset1_institution: { x: 300, y: 460, fontSize: 9, maxWidth: 100 },
  asset1_value: { x: 460, y: 460, fontSize: 9 },

  asset2_member: { x: 70, y: 442, fontSize: 9 },
  asset2_type: { x: 190, y: 442, fontSize: 9 },
  asset2_institution: { x: 300, y: 442, fontSize: 9, maxWidth: 100 },
  asset2_value: { x: 460, y: 442, fontSize: 9 },

  asset3_member: { x: 70, y: 424, fontSize: 9 },
  asset3_type: { x: 190, y: 424, fontSize: 9 },
  asset3_institution: { x: 300, y: 424, fontSize: 9, maxWidth: 100 },
  asset3_value: { x: 460, y: 424, fontSize: 9 },

  // Total assets
  totalAssets: { x: 460, y: 390, fontSize: 10 },

  // Qualification checkbox
  qualifies: { x: 65, y: 365, fontSize: 10 },
};

// Helper function to get coordinate with defaults
export function getCoordinate(
  map: CoordinateMap,
  fieldName: string,
  defaultX: number = 50,
  defaultY: number = 700
): FieldCoordinate {
  return map[fieldName] || { x: defaultX, y: defaultY, fontSize: 9 };
}
