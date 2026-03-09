// Shared verification and applicant data for consistency across components
// Section 8 PBRA verification types per HUD Handbook 4350.3

export type VerificationStatus = "Pending" | "Received";

export interface EmailMessage {
  from: string;
  to: string;
  date: string;
  subject: string;
  body: string;
}

export interface PhoneCall {
  date: string;
  duration: string;
  direction: "inbound" | "outbound";
  summary: string;
  recordingAvailable: boolean;
}

export interface Verification {
  id: string;
  applicant: string;
  applicantId: string;
  type: string;
  category: "Income" | "Assets" | "Identity";
  title: string;
  source: string;
  incomeSource?: string;
  requestedDate: string;
  receivedDate?: string;
  verifiedDate?: string;
  status: VerificationStatus;
  verifiedBy?: string;
  contactEmail?: string;
  deadline?: string;
  document?: string;
  emailThread?: EmailMessage[];
  phoneCall?: PhoneCall;
  outreachAttempts?: Array<{ type: string; date: string; status: string }>;
}

// Centralized verification data — Section 8 PBRA verification types
export const allVerifications: Verification[] = [
  // ── EIV Income Report (primary PBRA verification tool) ──
  {
    id: "eiv-riccardo",
    applicant: "Riccardo Garcia",
    applicantId: "1",
    type: "EIV Income Report",
    category: "Income",
    title: "EIV Income Verification Report",
    source: "HUD Enterprise Income Verification System",
    requestedDate: "Jan 5, 2026",
    receivedDate: "Jan 5, 2026",
    status: "Received",
    verifiedBy: "HUD EIV System Pull",
    document: "EIV_Report_Riccardo_Garcia_2026.pdf",
    emailThread: [
      {
        from: "compliance@eliseai.com",
        to: "riccardo.garcia@email.com",
        date: "Jan 5, 2026 9:00 AM",
        subject: "Annual Recertification — EIV Consent Form Required",
        body: "Dear Mr. Garcia,\n\nAs part of your annual recertification at Riverside Commons, we are required to pull an EIV (Enterprise Income Verification) report through HUD's system.\n\nPlease sign the attached HUD-9887 and HUD-9887-A consent forms and return them by January 15, 2026. No further action is needed on your part — we will use the report to verify income and notify you of any discrepancies.\n\nThank you,\nCompliance Team\nEliseAI",
      },
      {
        from: "riccardo.garcia@email.com",
        to: "compliance@eliseai.com",
        date: "Jan 8, 2026 2:15 PM",
        subject: "RE: Annual Recertification — EIV Consent Form Required",
        body: "Hi,\n\nSigned forms are attached. Let me know if you need anything else.\n\nThanks,\nRiccardo",
      },
    ],
  },

  // ── Employer VOE (to resolve EIV wage discrepancy) ──
  {
    id: "voe-riccardo",
    applicant: "Riccardo Garcia",
    applicantId: "1",
    type: "VOE",
    category: "Income",
    title: "Employer Verification of Employment & Income",
    source: "City of New York — Department of Finance",
    requestedDate: "Jan 15, 2026",
    receivedDate: "Jan 18, 2026",
    status: "Received",
    verifiedBy: "Employer Written Confirmation",
    document: "VOE_Riccardo_CityNYC_DOF_2026.pdf",
    emailThread: [
      {
        from: "compliance@eliseai.com",
        to: "hr@finance.nyc.gov",
        date: "Jan 15, 2026 9:15 AM",
        subject: "Employment & Income Verification Request — Riccardo Garcia",
        body: "Dear NYC Department of Finance HR,\n\nWe are processing a Section 8 PBRA annual recertification for Riccardo Garcia, a tenant at Riverside Commons, Unit 215 (HAP Contract HAP-NY-2024-0012).\n\nHUD's EIV system shows a wage discrepancy of $600. Please confirm:\n1. Current employment status\n2. Position/Title\n3. Annual salary as of January 1, 2026\n4. Any mid-year salary adjustments in 2025\n\nPlease complete the attached HUD VOE form and return via email.\n\nThank you,\nCompliance Team\nEliseAI",
      },
      {
        from: "hr@finance.nyc.gov",
        to: "compliance@eliseai.com",
        date: "Jan 18, 2026 11:42 AM",
        subject: "RE: Employment & Income Verification Request — Riccardo Garcia",
        body: "This confirms that Riccardo Garcia is employed as a Budget Analyst, Grade 18. His base salary is $28,800/year, which includes a $600/year merit increase effective July 1, 2025. The mid-year increase accounts for the EIV discrepancy noted.\n\nPlease find the signed verification form attached.\n\nBest regards,\nHR Division\nNYC Department of Finance",
      },
    ],
  },

  // ── SSA Benefit Letter ──
  {
    id: "ssa-oksana",
    applicant: "Oksana Lukianovets",
    applicantId: "3",
    type: "SSA Benefit Letter",
    category: "Income",
    title: "Social Security Award Letter",
    source: "Social Security Administration",
    requestedDate: "Feb 20, 2026",
    status: "Pending",
    contactEmail: "oksana.lukianovets@email.com",
    deadline: "Mar 15, 2026",
    outreachAttempts: [
      { type: "Email", date: "Feb 20, 2026", status: "Sent" },
      { type: "Phone", date: "Feb 27, 2026", status: "Left voicemail" },
    ],
    emailThread: [
      {
        from: "compliance@eliseai.com",
        to: "oksana.lukianovets@email.com",
        date: "Feb 20, 2026 10:00 AM",
        subject: "Annual Recertification — SSA Benefit Letter Required",
        body: "Dear Ms. Lukianovets,\n\nFor your annual recertification at Maple Heights, Unit 7C (HAP Contract HAP-NY-2021-0089), we need a copy of your current SSA award letter showing your monthly Social Security benefit amount.\n\nHUD's EIV system shows a discrepancy of $1,200 between your reported Social Security income and SSA records. Please submit one of the following:\n• 2026 SSA award letter\n• My Social Security online benefit statement\n• SSA-1099 for the most recent tax year\n\nDeadline: March 15, 2026\n\nThank you,\nCompliance Team\nEliseAI",
      },
    ],
  },

  // ── HUD Consent Forms (9887 / 9887-A) ──
  {
    id: "consent-oksana",
    applicant: "Oksana Lukianovets",
    applicantId: "3",
    type: "HUD Consent Form",
    category: "Identity",
    title: "HUD-9887 / 9887-A Consent to Release Information",
    source: "Tenant — Oksana Lukianovets",
    requestedDate: "Feb 20, 2026",
    receivedDate: "Feb 24, 2026",
    status: "Received",
    verifiedBy: "Document Review (Staff)",
    document: "HUD9887_Lukianovets_2026.pdf",
    emailThread: [
      {
        from: "compliance@eliseai.com",
        to: "oksana.lukianovets@email.com",
        date: "Feb 20, 2026 10:00 AM",
        subject: "Annual Recertification — HUD Consent Forms Required",
        body: "Dear Ms. Lukianovets,\n\nPlease complete and sign the attached HUD-9887 and HUD-9887-A forms authorizing the release of information to verify your income through EIV and other third-party sources.\n\nThese forms are required by HUD for all annual recertifications under the Section 8 PBRA program.\n\nPlease return by February 28, 2026.\n\nThank you,\nCompliance Team\nEliseAI",
      },
      {
        from: "oksana.lukianovets@email.com",
        to: "compliance@eliseai.com",
        date: "Feb 24, 2026 3:30 PM",
        subject: "RE: Annual Recertification — HUD Consent Forms Required",
        body: "Hi,\n\nI have attached the signed HUD-9887 and 9887-A forms.\n\nThanks,\nOksana",
      },
    ],
  },

  // ── Bank Statement (asset verification) ──
  {
    id: "bank-maria",
    applicant: "Maria Garcia",
    applicantId: "2",
    type: "Bank Statement",
    category: "Assets",
    title: "Bank Statement — Checking & Savings",
    source: "Chase Bank",
    incomeSource: "Bank Account",
    requestedDate: "Jan 12, 2026",
    receivedDate: "Jan 20, 2026",
    status: "Received",
    verifiedBy: "Document Review (Staff)",
    document: "BankStatement_Maria_Garcia_Chase_Dec2025.pdf",
    emailThread: [
      {
        from: "compliance@eliseai.com",
        to: "maria.garcia@email.com",
        date: "Jan 12, 2026 11:00 AM",
        subject: "Annual Recertification — Bank Statements Required",
        body: "Dear Maria,\n\nFor your annual recertification at Riverside Commons, we need the most recent 3 months of bank statements for all checking and savings accounts.\n\nPlease ensure all pages are included. Statements are used to verify asset balances and actual income per HUD 4350.3 §5-7.\n\nDeadline: January 31, 2026.\n\nThank you,\nCompliance Team",
      },
      {
        from: "maria.garcia@email.com",
        to: "compliance@eliseai.com",
        date: "Jan 20, 2026 3:45 PM",
        subject: "RE: Annual Recertification — Bank Statements Required",
        body: "Hi,\n\nAttached are the October, November, and December 2025 bank statements for my Chase checking account. I do not have a separate savings account.\n\nThank you,\nMaria",
      },
    ],
  },

  // ── EIV Income Report — Sarah Thompson (interim, unresolved discrepancy) ──
  {
    id: "eiv-sarah",
    applicant: "Sarah Thompson",
    applicantId: "6",
    type: "EIV Income Report",
    category: "Income",
    title: "EIV Income Verification Report",
    source: "HUD Enterprise Income Verification System",
    requestedDate: "Feb 14, 2026",
    receivedDate: "Feb 14, 2026",
    status: "Received",
    verifiedBy: "HUD EIV System Pull",
    document: "EIV_Report_Sarah_Thompson_2026.pdf",
    emailThread: [
      {
        from: "compliance@eliseai.com",
        to: "sarah.thompson@email.com",
        date: "Feb 14, 2026 8:30 AM",
        subject: "Interim Recertification — EIV Income Discrepancy Notice",
        body: "Dear Ms. Thompson,\n\nDuring your interim recertification review at Meadow Lane, Unit 7 (HAP Contract HAP-OH-2022-0041), HUD's EIV system identified a wage discrepancy.\n\nEIV shows wages of $33,600 for the most recent 12 months, while your Tenant Income Certification reports $27,600 — a difference of $6,000.\n\nYou must provide one of the following to resolve this discrepancy within 30 days:\n• 3 most recent pay stubs from all employers\n• Employer Verification of Employment (VOE)\n• Written explanation if income decreased\n\nFailure to resolve may result in repayment of overpaid HAP subsidy.\n\nThank you,\nCompliance Team\nEliseAI",
      },
    ],
  },

  // ── VOE — Sarah Thompson (pending to resolve EIV discrepancy) ──
  {
    id: "voe-sarah",
    applicant: "Sarah Thompson",
    applicantId: "6",
    type: "VOE",
    category: "Income",
    title: "Employer Verification of Employment & Income",
    source: "Acme Manufacturing",
    requestedDate: "Feb 15, 2026",
    status: "Pending",
    contactEmail: "hr@acme-mfg.com",
    deadline: "Mar 15, 2026",
    outreachAttempts: [
      { type: "Email", date: "Feb 15, 2026", status: "Sent" },
      { type: "Email", date: "Feb 22, 2026", status: "Follow-up sent" },
      { type: "Phone", date: "Mar 01, 2026", status: "Left voicemail" },
    ],
    emailThread: [
      {
        from: "compliance@eliseai.com",
        to: "hr@acme-mfg.com",
        date: "Feb 15, 2026 10:30 AM",
        subject: "Employment & Income Verification Request — Sarah Thompson",
        body: "Dear Acme Manufacturing HR,\n\nWe are processing a Section 8 PBRA interim recertification for Sarah Thompson (Meadow Lane, Unit 7).\n\nHUD's EIV system shows a wage discrepancy. Please confirm:\n1. Current employment status and position\n2. Current annual salary or hourly rate and average hours per week\n3. Any changes in employment status or wages in the past 12 months\n\nPlease complete the attached VOE form and return by March 15, 2026.\n\nThank you,\nCompliance Team\nEliseAI",
      },
      {
        from: "compliance@eliseai.com",
        to: "hr@acme-mfg.com",
        date: "Feb 22, 2026 9:00 AM",
        subject: "Follow-up: Verification Request — Sarah Thompson",
        body: "Dear Acme Manufacturing HR,\n\nThis is a follow-up to our request sent February 15 regarding Sarah Thompson.\n\nWe have not received a response. This is time-sensitive as it relates to a required HUD EIV discrepancy resolution.\n\nDeadline: March 15, 2026\n\nThank you,\nCompliance Team\nEliseAI",
      },
    ],
  },
];

// Identity data by applicant
export const identityByApplicant: Record<string, {
  status: "Verified" | "Pending";
  method: string;
  date: string;
  document: string;
  idType: string;
  idNumber: string;
  expirationDate: string;
  fields: Array<{ label: string; value: string; status: "verified" | "pending" }>;
}> = {
  "1": {
    status: "Verified",
    method: "Elise ID Verification",
    date: "Jan 8, 2026",
    document: "NY_Drivers_License_Riccardo.pdf",
    idType: "NY Driver's License",
    idNumber: "****1234",
    expirationDate: "03/15/2027",
    fields: [
      { label: "Full Name", value: "Riccardo Garcia", status: "verified" },
      { label: "Date of Birth", value: "01/15/1985", status: "verified" },
      { label: "SSN", value: "***-**-1234", status: "verified" },
      { label: "Address Match", value: "215 Riverside Commons", status: "verified" },
    ],
  },
  "2": {
    status: "Verified",
    method: "Document Review (Staff)",
    date: "Jan 10, 2026",
    document: "NY_State_ID_Maria.pdf",
    idType: "NY State ID",
    idNumber: "****5678",
    expirationDate: "05/22/2027",
    fields: [
      { label: "Full Name", value: "Maria Garcia", status: "verified" },
      { label: "Date of Birth", value: "05/22/1988", status: "verified" },
      { label: "SSN", value: "***-**-5678", status: "verified" },
      { label: "Address Match", value: "215 Riverside Commons", status: "verified" },
    ],
  },
  "3": {
    status: "Verified",
    method: "Document Review (Staff)",
    date: "Feb 24, 2026",
    document: "NY_State_ID_Oksana.pdf",
    idType: "NY State ID",
    idNumber: "****9012",
    expirationDate: "09/01/2028",
    fields: [
      { label: "Full Name", value: "Oksana Lukianovets", status: "verified" },
      { label: "Date of Birth", value: "03/12/1952", status: "verified" },
      { label: "SSN", value: "***-**-9012", status: "verified" },
      { label: "Address Match", value: "7C Maple Heights", status: "verified" },
    ],
  },
};

// Anomaly detection data by applicant
export const anomalyByApplicant: Record<string, {
  status: "Pass" | "Risk" | "Fail";
  summary: string;
  checks: Array<{
    name: string;
    result: "Pass" | "Fail" | "N/A";
    explanation: string;
    details?: string;
  }>;
}> = {
  "1": {
    status: "Risk",
    summary: "1 EIV discrepancy resolved via employer VOE",
    checks: [
      { name: "EIV Income Match", result: "Pass", explanation: "EIV wage discrepancy resolved — VOE confirmed mid-year raise" },
      { name: "HUD-9887 Consent on File", result: "Pass", explanation: "Signed HUD-9887 and 9887-A received Jan 8, 2026" },
      { name: "SSA Benefit Cross-check", result: "N/A", explanation: "Tenant does not receive Social Security" },
      { name: "Consecutive Pay Stubs", result: "Pass", explanation: "3 most recent pay stubs received and reviewed" },
      { name: "Bank Statement Completeness", result: "Pass", explanation: "Full 3-month bank statement received (all pages)" },
    ],
  },
  "2": {
    status: "Risk",
    summary: "Bank statement received; EIV consent pending",
    checks: [
      { name: "EIV Income Match", result: "N/A", explanation: "No EIV report pulled yet for co-head" },
      { name: "HUD-9887 Consent on File", result: "Fail", explanation: "HUD-9887 consent not yet received from Maria Garcia", details: "Required before EIV report can be accessed. Request sent Jan 12, 2026." },
      { name: "SSA Benefit Cross-check", result: "N/A", explanation: "Tenant does not receive Social Security" },
      { name: "Consecutive Pay Stubs", result: "N/A", explanation: "No wages reported" },
      { name: "Bank Statement Completeness", result: "Pass", explanation: "All 3 months of Chase bank statements received" },
    ],
  },
  "3": {
    status: "Fail",
    summary: "EIV discrepancy unresolved — SSA amount mismatch $1,200",
    checks: [
      { name: "EIV Income Match", result: "Fail", explanation: "SSA EIV shows $13,200; tenant reported $12,000 — $1,200 gap unresolved", details: "SSA award letter requested Feb 20, 2026. No response yet. Deadline Mar 15, 2026." },
      { name: "HUD-9887 Consent on File", result: "Pass", explanation: "Signed HUD-9887 received Feb 24, 2026" },
      { name: "SSA Benefit Cross-check", result: "Fail", explanation: "SSA benefit letter not yet submitted to resolve discrepancy" },
      { name: "Consecutive Pay Stubs", result: "N/A", explanation: "No wage employment reported" },
      { name: "Bank Statement Completeness", result: "N/A", explanation: "No bank statements required" },
    ],
  },
  "6": {
    status: "Fail",
    summary: "EIV wage discrepancy $6,000 — VOE pending from employer",
    checks: [
      { name: "EIV Income Match", result: "Fail", explanation: "EIV wages $33,600 vs. reported $27,600 — $6,000 discrepancy unresolved", details: "VOE requested from Acme Manufacturing Feb 15, 2026. Three outreach attempts. No response." },
      { name: "HUD-9887 Consent on File", result: "Pass", explanation: "Signed consent on file from prior certification" },
      { name: "SSA Benefit Cross-check", result: "N/A", explanation: "Tenant does not receive Social Security" },
      { name: "Consecutive Pay Stubs", result: "N/A", explanation: "Pay stubs not yet submitted" },
      { name: "Bank Statement Completeness", result: "N/A", explanation: "Bank statements not yet requested" },
    ],
  },
};

// Questionnaire responses by applicant (PBRA-specific questions)
export const questionnaireByApplicant: Record<string, {
  completedDate: string;
  responses: Array<{
    category: string;
    question: string;
    answer: string;
    hasDiscrepancy?: boolean;
    discrepancyNote?: string;
  }>;
}> = {
  "1": {
    completedDate: "Jan 4, 2026",
    responses: [
      { category: "Household", question: "Are all household members full-time students?", answer: "No" },
      { category: "Household", question: "Is any household member elderly (age 62+)?", answer: "No" },
      { category: "Household", question: "Is any household member disabled?", answer: "No" },
      { category: "Household", question: "Number of dependents under 18?", answer: "0" },
      { category: "Income", question: "Do you receive employment wages/salaries?", answer: "Yes — City of New York, $2,400/month" },
      { category: "Income", question: "Do you receive Social Security or SSDI benefits?", answer: "No" },
      { category: "Income", question: "Do you receive any pension, annuity, or retirement income?", answer: "No" },
      { category: "Income", question: "Do you receive child support or alimony?", answer: "No" },
      { category: "Income", question: "Do you have any self-employment income?", answer: "No" },
      { category: "Assets", question: "Do you have any checking or savings accounts?", answer: "Yes — Chase checking, balance approx. $1,800" },
      { category: "Assets", question: "Do you own any real estate?", answer: "No" },
      { category: "Assets", question: "Do you have any retirement or investment accounts?", answer: "No" },
      { category: "PBRA", question: "Have you received any lump sum payments in the past 12 months?", answer: "No" },
      { category: "PBRA", question: "Do you pay for any utilities included in your utility allowance?", answer: "Yes — electricity" },
    ],
  },
  "2": {
    completedDate: "Jan 5, 2026",
    responses: [
      { category: "Household", question: "Are all household members full-time students?", answer: "No" },
      { category: "Household", question: "Is any household member elderly (age 62+)?", answer: "No" },
      { category: "Household", question: "Is any household member disabled?", answer: "No" },
      { category: "Household", question: "Number of dependents under 18?", answer: "0" },
      { category: "Income", question: "Do you receive employment wages/salaries?", answer: "No — currently unemployed" },
      { category: "Income", question: "Do you receive Social Security or SSDI benefits?", answer: "No" },
      { category: "Income", question: "Do you receive any pension, annuity, or retirement income?", answer: "No" },
      { category: "Income", question: "Do you receive child support or alimony?", answer: "No" },
      { category: "Income", question: "Do you have any self-employment income?", answer: "No" },
      { category: "Assets", question: "Do you have any checking or savings accounts?", answer: "Yes — Chase checking (shared with household head)" },
      { category: "Assets", question: "Do you own any real estate?", answer: "No" },
      { category: "Assets", question: "Do you have any retirement or investment accounts?", answer: "No" },
      { category: "PBRA", question: "Have you received any lump sum payments in the past 12 months?", answer: "No" },
      { category: "PBRA", question: "Do you pay for any utilities included in your utility allowance?", answer: "No" },
    ],
  },
  "3": {
    completedDate: "Feb 22, 2026",
    responses: [
      { category: "Household", question: "Are all household members full-time students?", answer: "No" },
      { category: "Household", question: "Is any household member elderly (age 62+)?", answer: "Yes — head of household is 73" },
      { category: "Household", question: "Is any household member disabled?", answer: "Yes — co-tenant Sana San receives SSDI" },
      { category: "Household", question: "Number of dependents under 18?", answer: "0" },
      { category: "Income", question: "Do you receive employment wages/salaries?", answer: "No" },
      { category: "Income", question: "Do you receive Social Security or SSDI benefits?", answer: "Yes — $1,000/month (SSA)", hasDiscrepancy: true, discrepancyNote: "EIV shows $1,100/month — SSA award letter requested to resolve" },
      { category: "Income", question: "Do you receive any pension, annuity, or retirement income?", answer: "No" },
      { category: "Income", question: "Do you receive child support or alimony?", answer: "No" },
      { category: "Income", question: "Do you have any self-employment income?", answer: "No" },
      { category: "Assets", question: "Do you have any checking or savings accounts?", answer: "Yes — Wells Fargo savings, balance approx. $2,200" },
      { category: "Assets", question: "Do you own any real estate?", answer: "No" },
      { category: "Assets", question: "Do you have any retirement or investment accounts?", answer: "No" },
      { category: "PBRA", question: "Have you received any lump sum payments in the past 12 months?", answer: "No" },
      { category: "PBRA", question: "Do you pay for any utilities included in your utility allowance?", answer: "Yes — electricity and gas" },
    ],
  },
};

// Helper function to get verifications by applicant
export const getVerificationsByApplicant = (applicantId: string): Verification[] => {
  return allVerifications.filter(v => v.applicantId === applicantId);
};

// Helper function to get pending verifications count
export const getPendingVerificationsCount = (): number => {
  return allVerifications.filter(v => v.status === "Pending").length;
};
