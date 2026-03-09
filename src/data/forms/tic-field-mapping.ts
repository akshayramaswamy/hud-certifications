// TIC Field Mapping
// Maps semantic field names to actual PDF form field names
// Run [Dev] Diagnose PDF Fields in the UI to discover actual field names

// Placeholder mapping - will be populated after running PDF diagnostics
// The diagnostic tool will output the actual field names from the PDF

export interface MemberRowFields {
  name: string;
  relationship: string;
  dob: string;
  ftStudent: string;
  ssn: string;
}

export interface TICFieldMapping {
  // Header fields
  effectiveDate: string;
  propertyName: string;
  unitNumber: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  county: string;
  binNumber: string;

  // Certification type checkboxes
  checkInitial: string;
  checkRecert: string;
  checkOther: string;
  checkCorrection: string;

  // Member rows (array index = row number, 0-based)
  members: MemberRowFields[];

  // Income section
  income: {
    // Employment income rows
    employment: string[];
    // Social Security/Pension rows
    socialSecurity: string[];
    // Other income rows
    other: string[];
    // Total annual income
    totalIncome: string;
  };

  // Asset section
  assets: {
    totalAssets: string;
    imputedIncome: string;
    actualIncome: string;
    greaterIncome: string;
  };

  // Rent section
  rent: {
    tenantRent: string;
    utilityAllowance: string;
    otherCharges: string;
    totalTenantPayment: string;
    grossRent: string;
    rentAssistance: string;
  };
}

// Default empty mapping - populate after running diagnostics
export const TIC_FIELDS: TICFieldMapping = {
  // Header fields - update with actual field names from PDF
  effectiveDate: '',
  propertyName: '',
  unitNumber: '',
  address: '',
  city: '',
  state: '',
  zip: '',
  county: '',
  binNumber: '',

  // Certification type checkboxes
  checkInitial: '',
  checkRecert: '',
  checkOther: '',
  checkCorrection: '',

  // Member rows - 6 rows available on standard TIC form
  // Each row has fields for: name, relationship, DOB, FT student status, last 4 SSN
  members: [
    { name: '', relationship: '', dob: '', ftStudent: '', ssn: '' },
    { name: '', relationship: '', dob: '', ftStudent: '', ssn: '' },
    { name: '', relationship: '', dob: '', ftStudent: '', ssn: '' },
    { name: '', relationship: '', dob: '', ftStudent: '', ssn: '' },
    { name: '', relationship: '', dob: '', ftStudent: '', ssn: '' },
    { name: '', relationship: '', dob: '', ftStudent: '', ssn: '' },
  ],

  // Income section
  income: {
    employment: ['', '', '', '', '', ''],
    socialSecurity: ['', '', '', '', '', ''],
    other: ['', '', '', '', '', ''],
    totalIncome: '',
  },

  // Asset section
  assets: {
    totalAssets: '',
    imputedIncome: '',
    actualIncome: '',
    greaterIncome: '',
  },

  // Rent section
  rent: {
    tenantRent: '',
    utilityAllowance: '',
    otherCharges: '',
    totalTenantPayment: '',
    grossRent: '',
    rentAssistance: '',
  },
};

// Helper to check if mapping is populated
export function isMappingPopulated(): boolean {
  // Check if at least the first member row has field names
  return TIC_FIELDS.members[0].name !== '';
}

// ============================================================
// pdf.co Field Mapping
// These are the actual field names discovered via pdf.co API
// Run the "Discover Fields (pdf.co)" button in dev mode to populate
// ============================================================

// Placeholder - will be populated after running pdf.co field discovery
// The discovery tool will output the actual field names from the PDF
export const TIC_PDFCO_FIELDS = {
  // Header fields - discovered via pdf.co
  effectiveDate: '',
  propertyName: '',
  unitNumber: '',
  address: '',
  city: '',
  state: '',
  zip: '',
  county: '',
  binNumber: '',

  // Certification type checkboxes
  checkInitial: '',
  checkRecert: '',
  checkOther: '',
  checkCorrection: '',

  // Member rows (6 rows max on standard TIC form)
  members: [
    { name: '', relationship: '', dob: '', ftStudent: '', ssn: '' },
    { name: '', relationship: '', dob: '', ftStudent: '', ssn: '' },
    { name: '', relationship: '', dob: '', ftStudent: '', ssn: '' },
    { name: '', relationship: '', dob: '', ftStudent: '', ssn: '' },
    { name: '', relationship: '', dob: '', ftStudent: '', ssn: '' },
    { name: '', relationship: '', dob: '', ftStudent: '', ssn: '' },
  ],

  // Income section
  income: {
    employment: ['', '', '', '', '', ''],
    socialSecurity: ['', '', '', '', '', ''],
    other: ['', '', '', '', '', ''],
    totalIncome: '',
  },

  // Asset section
  assets: {
    totalAssets: '',
    imputedIncome: '',
    actualIncome: '',
    greaterIncome: '',
  },

  // Rent section
  rent: {
    tenantRent: '',
    utilityAllowance: '',
    otherCharges: '',
    totalTenantPayment: '',
    grossRent: '',
    rentAssistance: '',
  },
};

// Helper to check if pdf.co mapping is populated
export function isPdfCoMappingPopulated(): boolean {
  return TIC_PDFCO_FIELDS.members[0].name !== '';
}

// Helper to get member field name by row and field type
export function getMemberField(rowIndex: number, fieldType: keyof MemberRowFields): string | null {
  if (rowIndex < 0 || rowIndex >= TIC_FIELDS.members.length) {
    return null;
  }
  const fieldName = TIC_FIELDS.members[rowIndex][fieldType];
  return fieldName || null;
}
