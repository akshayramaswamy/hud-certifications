import { Certification } from "@/types/certification";

// ─────────────────────────────────────────────────────────────────
// Section 8 PBRA Mock Certifications
// HUD Handbook 4350.3 — Project-Based Rental Assistance
// Financial math:
//   grossRent   = contractRent + utilityAllowance
//   ttp         = max(30% * adjustedAnnualIncome/12, 10% * annualGrossIncome/12, 25)
//   tenantRent  = max(ttp - utilityAllowance, 0)
//   hap         = contractRent - ttp  (min 0)
// ─────────────────────────────────────────────────────────────────

let certifications: Certification[] = [
  // ── 1 ── Annual Recert · TRACS Accepted
  {
    id: "489",
    building: "Riverside Commons",
    unit: "215",
    tenants: [
      { name: "Riccardo Garcia", isPrimary: true },
      { name: "Maria Garcia" },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-NY-2024-0012",
    certificationType: "Annual Recertification",
    effectiveDate: "Mar 01, 2025",
    certificationDueDate: "Mar 01, 2026",
    status: "TRACS Accepted",
    notices: [
      { type: "120d", sentDate: "Nov 01, 2025" },
      { type: "90d", sentDate: "Dec 01, 2025" },
      { type: "60d", sentDate: "Jan 01, 2026" },
      { type: "30d", sentDate: "Feb 01, 2026" },
    ],
    progress: 100,
    lastApplicantTouch: "Feb 14, 5:12 PM",
    lastAgentTouch: "Feb 20, 10:58 AM",
    // Income
    annualGrossIncome: 28800,   // $2,400/mo wages
    adjustedAnnualIncome: 25200, // minus $3,600 dependent deduction
    // TTP: 30% of $25,200/12 = $630; 10% of $28,800/12 = $240 → TTP = $630
    ttp: 630,
    contractRent: 1150,
    utilityAllowance: 125,
    grossRent: 1275,           // 1150 + 125
    tenantRent: 505,           // max(630 - 125, 0)
    hap: 520,                  // 1150 - 630
    tracsStatus: "Accepted",
    tracsSubmission: {
      status: "Accepted",
      recordType: "MAT30",
      submissionDate: "Feb 18, 2026",
      batchProcessingDate: "Feb 19, 2026",
      acceptanceDate: "Feb 20, 2026",
      errorCodes: [],
      resubmissionCount: 0,
    },
    eivStatus: "Discrepancies Resolved",
    eivRecord: {
      status: "Discrepancies Resolved",
      reportPulledDate: "Jan 10, 2026",
      reviewedDate: "Jan 18, 2026",
      discrepancies: [
        {
          type: "Wages",
          reportedAmount: 28800,
          eivAmount: 29400,
          difference: 600,
          resolved: true,
          resolvedDate: "Jan 18, 2026",
          resolvedBy: "Agent verification — employer confirmed $200/mo raise mid-year",
        },
      ],
    },
  },

  // ── 2 ── Move-In · Submitted
  {
    id: "490",
    building: "Oakwood Terrace",
    unit: "3B",
    tenants: [
      { name: "Nick Prentice", isPrimary: true },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-NJ-2023-0047",
    certificationType: "Move-In Certification",
    effectiveDate: "Apr 01, 2026",
    certificationDueDate: "Apr 01, 2026",
    status: "Submitted",
    notices: [],
    progress: 100,
    lastApplicantTouch: "Feb 18, 3:22 PM",
    lastAgentTouch: "Feb 22, 2:59 PM",
    annualGrossIncome: 18000,   // $1,500/mo wages
    adjustedAnnualIncome: 18000,
    ttp: 450,                   // 30% of $18,000/12 = $450
    contractRent: 1050,
    utilityAllowance: 100,
    grossRent: 1150,
    tenantRent: 350,            // 450 - 100
    hap: 600,                   // 1050 - 450
    tracsStatus: "Pending",
    tracsSubmission: {
      status: "Pending",
      recordType: "MAT10",
      submissionDate: "Feb 22, 2026",
      errorCodes: [],
      resubmissionCount: 0,
    },
    eivStatus: "Report Pulled",
    eivRecord: {
      status: "Report Pulled",
      reportPulledDate: "Feb 15, 2026",
      discrepancies: [],
    },
  },

  // ── 3 ── Annual Recert · Certification Started
  {
    id: "491",
    building: "Maple Heights",
    unit: "7C",
    tenants: [
      { name: "Oksana Lukianovets", isPrimary: true },
      { name: "Sana San" },
      { name: "Dmytro Lukianovets" },
    ],
    programs: ["Section 8 PBRA", "LIHTC 60%"],
    hapContractNumber: "HAP-NY-2021-0089",
    certificationType: "Annual Recertification",
    effectiveDate: "Jul 01, 2025",
    certificationDueDate: "Jul 01, 2026",
    status: "Certification Started",
    notices: [
      { type: "120d", sentDate: "Mar 01, 2026" },
    ],
    progress: 40,
    lastApplicantTouch: "Feb 24, 4:20 PM",
    lastAgentTouch: "Feb 25, 3:57 PM",
    annualGrossIncome: 22800,   // SSA + part-time wages
    adjustedAnnualIncome: 17400, // minus $5,400 elderly/disability deductions
    ttp: 435,                   // 30% of $17,400/12
    contractRent: 1200,
    utilityAllowance: 150,
    grossRent: 1350,
    tenantRent: 285,            // 435 - 150
    hap: 765,                   // 1200 - 435
    tracsStatus: "Not Submitted",
    eivStatus: "Report Pulled",
    eivRecord: {
      status: "Report Pulled",
      reportPulledDate: "Feb 20, 2026",
      discrepancies: [
        {
          type: "Social Security",
          reportedAmount: 12000,
          eivAmount: 13200,
          difference: 1200,
          resolved: false,
        },
      ],
    },
  },

  // ── 4 ── Interim Recert · TRACS Accepted
  {
    id: "492",
    building: "Cedar Park Apartments",
    unit: "412",
    tenants: [
      { name: "Cadee Qiu", isPrimary: true },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-CT-2022-0031",
    certificationType: "Interim Recertification",
    effectiveDate: "Feb 01, 2026",
    certificationDueDate: "Feb 01, 2026",
    status: "TRACS Accepted",
    notices: [
      { type: "interim-trigger", sentDate: "Jan 05, 2026" },
    ],
    progress: 100,
    lastApplicantTouch: "Feb 19, 11:05 AM",
    lastAgentTouch: "Feb 21, 9:30 AM",
    annualGrossIncome: 15600,   // New job; was $0
    adjustedAnnualIncome: 15600,
    ttp: 390,                   // 30% of $15,600/12
    contractRent: 975,
    utilityAllowance: 90,
    grossRent: 1065,
    tenantRent: 300,            // 390 - 90
    hap: 585,                   // 975 - 390
    tracsStatus: "Accepted",
    tracsSubmission: {
      status: "Accepted",
      recordType: "MAT30",
      submissionDate: "Feb 10, 2026",
      batchProcessingDate: "Feb 11, 2026",
      acceptanceDate: "Feb 12, 2026",
      errorCodes: [],
      resubmissionCount: 0,
    },
    eivStatus: "Reviewed",
    eivRecord: {
      status: "Reviewed",
      reportPulledDate: "Jan 28, 2026",
      reviewedDate: "Feb 05, 2026",
      discrepancies: [],
    },
  },

  // ── 5 ── Annual Recert · Approved
  {
    id: "493",
    building: "Willowbrook Village",
    unit: "101-A",
    tenants: [
      { name: "Kelsie Stoutamyer", isPrimary: true },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-PA-2020-0004",
    certificationType: "Annual Recertification",
    effectiveDate: "Apr 01, 2025",
    certificationDueDate: "Apr 01, 2026",
    status: "Approved",
    notices: [
      { type: "120d", sentDate: "Dec 01, 2025" },
      { type: "90d", sentDate: "Jan 01, 2026" },
      { type: "60d", sentDate: "Feb 01, 2026" },
      { type: "30d", sentDate: "Mar 01, 2026" },
    ],
    progress: 100,
    lastApplicantTouch: "Jan 22, 10:15 AM",
    lastAgentTouch: "Jan 28, 2:40 PM",
    annualGrossIncome: 13200,   // SSA only, elderly household
    adjustedAnnualIncome: 10200, // minus $3,000 elderly deduction
    ttp: 255,                   // 30% of $10,200/12 = $255; 10% of $13,200/12 = $110 → TTP = $255
    contractRent: 900,
    utilityAllowance: 85,
    grossRent: 985,
    tenantRent: 170,            // 255 - 85
    hap: 645,                   // 900 - 255
    tracsStatus: "Accepted",
    tracsSubmission: {
      status: "Accepted",
      recordType: "MAT30",
      submissionDate: "Jan 20, 2026",
      batchProcessingDate: "Jan 21, 2026",
      acceptanceDate: "Jan 22, 2026",
      errorCodes: [],
      resubmissionCount: 0,
    },
    eivStatus: "Discrepancies Resolved",
    eivRecord: {
      status: "Discrepancies Resolved",
      reportPulledDate: "Dec 20, 2025",
      reviewedDate: "Jan 05, 2026",
      discrepancies: [],
    },
  },

  // ── 6 ── Annual Recert · Not Started
  {
    id: "494",
    building: "Sunrise Gardens",
    unit: "1205",
    tenants: [
      { name: "Emma Ashwin-Rinaldi", isPrimary: true },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-NY-2022-0118",
    certificationType: "Annual Recertification",
    effectiveDate: "Aug 01, 2025",
    certificationDueDate: "Aug 01, 2026",
    status: "Not Started",
    notices: [],
    progress: 0,
    lastApplicantTouch: "–",
    lastAgentTouch: "–",
    annualGrossIncome: 26400,
    adjustedAnnualIncome: 24000,
    ttp: 600,                   // 30% of $24,000/12
    contractRent: 1100,
    utilityAllowance: 110,
    grossRent: 1210,
    tenantRent: 490,            // 600 - 110
    hap: 500,                   // 1100 - 600
    tracsStatus: "Not Submitted",
    eivStatus: "Not Started",
  },

  // ── 7 ── Move-In · Submitted
  {
    id: "495",
    building: "Elmwood Residences",
    unit: "2F",
    tenants: [
      { name: "Anthony Garcia", isPrimary: true },
      { name: "Luz Garcia" },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-NJ-2024-0063",
    certificationType: "Move-In Certification",
    effectiveDate: "May 01, 2026",
    certificationDueDate: "May 01, 2026",
    status: "Submitted",
    notices: [],
    progress: 95,
    lastApplicantTouch: "Feb 26, 1:30 PM",
    lastAgentTouch: "Feb 27, 9:15 AM",
    annualGrossIncome: 31200,   // $2,600/mo wages
    adjustedAnnualIncome: 27600, // minus $3,600 dependent
    ttp: 690,                   // 30% of $27,600/12
    contractRent: 1300,
    utilityAllowance: 130,
    grossRent: 1430,
    tenantRent: 560,            // 690 - 130
    hap: 610,                   // 1300 - 690
    tracsStatus: "Pending",
    tracsSubmission: {
      status: "Pending",
      recordType: "MAT10",
      submissionDate: "Feb 27, 2026",
      errorCodes: [],
      resubmissionCount: 0,
    },
    eivStatus: "Report Pulled",
    eivRecord: {
      status: "Report Pulled",
      reportPulledDate: "Feb 20, 2026",
      discrepancies: [],
    },
  },

  // ── 8 ── Annual Recert · Needs Correction (TRACS Error)
  {
    id: "496",
    building: "Pine Valley Estates",
    unit: "308",
    tenants: [
      { name: "Marcus Stoutamyer", isPrimary: true },
    ],
    programs: ["Section 8 PBRA", "LIHTC 60%"],
    hapContractNumber: "HAP-PA-2021-0027",
    certificationType: "Annual Recertification",
    effectiveDate: "May 01, 2025",
    certificationDueDate: "May 01, 2026",
    status: "TRACS Error",
    notices: [
      { type: "120d", sentDate: "Jan 01, 2026" },
      { type: "90d", sentDate: "Feb 01, 2026" },
    ],
    progress: 85,
    lastApplicantTouch: "Feb 18, 4:45 PM",
    lastAgentTouch: "Feb 24, 11:20 AM",
    annualGrossIncome: 19800,
    adjustedAnnualIncome: 16800,
    ttp: 420,                   // 30% of $16,800/12
    contractRent: 1000,
    utilityAllowance: 95,
    grossRent: 1095,
    tenantRent: 325,            // 420 - 95
    hap: 580,                   // 1000 - 420
    tracsStatus: "Error",
    tracsSubmission: {
      status: "Error",
      recordType: "MAT30",
      submissionDate: "Feb 16, 2026",
      batchProcessingDate: "Feb 17, 2026",
      errorCodes: ["E0032 - SSN mismatch", "W0015 - HAP contract inactive"],
      resubmissionCount: 1,
    },
    eivStatus: "Reviewed",
    eivRecord: {
      status: "Reviewed",
      reportPulledDate: "Jan 25, 2026",
      reviewedDate: "Feb 02, 2026",
      discrepancies: [],
    },
  },

  // ── 9 ── Interim Recert · TRACS Accepted
  {
    id: "497",
    building: "Brookside Manor",
    unit: "505",
    tenants: [
      { name: "Arlandra Addams", isPrimary: true },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-MD-2019-0055",
    certificationType: "Interim Recertification",
    effectiveDate: "Mar 01, 2026",
    certificationDueDate: "Mar 01, 2026",
    status: "TRACS Accepted",
    notices: [
      { type: "interim-trigger", sentDate: "Jan 20, 2026" },
    ],
    progress: 100,
    lastApplicantTouch: "Feb 12, 2:15 PM",
    lastAgentTouch: "Feb 17, 10:00 AM",
    annualGrossIncome: 24000,   // Job change
    adjustedAnnualIncome: 21600,
    ttp: 540,                   // 30% of $21,600/12
    contractRent: 1050,
    utilityAllowance: 100,
    grossRent: 1150,
    tenantRent: 440,            // 540 - 100
    hap: 510,                   // 1050 - 540
    tracsStatus: "Accepted",
    tracsSubmission: {
      status: "Accepted",
      recordType: "MAT30",
      submissionDate: "Feb 10, 2026",
      batchProcessingDate: "Feb 11, 2026",
      acceptanceDate: "Feb 12, 2026",
      errorCodes: [],
      resubmissionCount: 0,
    },
    eivStatus: "Discrepancies Resolved",
    eivRecord: {
      status: "Discrepancies Resolved",
      reportPulledDate: "Feb 01, 2026",
      reviewedDate: "Feb 08, 2026",
      discrepancies: [],
    },
  },

  // ── 10 ── Annual Recert · Certification Started
  {
    id: "498",
    building: "Lakeview Heights",
    unit: "11B",
    tenants: [
      { name: "Lauren Snyder", isPrimary: true },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-NY-2020-0072",
    certificationType: "Annual Recertification",
    effectiveDate: "Jul 01, 2025",
    certificationDueDate: "Jul 01, 2026",
    status: "Certification Started",
    notices: [
      { type: "120d", sentDate: "Mar 01, 2026" },
    ],
    progress: 45,
    lastApplicantTouch: "Feb 20, 9:30 AM",
    lastAgentTouch: "Feb 22, 3:10 PM",
    annualGrossIncome: 17400,
    adjustedAnnualIncome: 14400,
    ttp: 360,                   // 30% of $14,400/12
    contractRent: 950,
    utilityAllowance: 80,
    grossRent: 1030,
    tenantRent: 280,            // 360 - 80
    hap: 590,                   // 950 - 360
    tracsStatus: "Not Submitted",
    eivStatus: "Not Started",
  },

  // ── 11 ── Annual Recert · Not Started
  {
    id: "499",
    building: "Highland Park",
    unit: "204",
    tenants: [
      { name: "Lauren Snyder", isPrimary: true },
      { name: "Michael Snyder" },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-NY-2021-0033",
    certificationType: "Annual Recertification",
    effectiveDate: "Sep 01, 2025",
    certificationDueDate: "Sep 01, 2026",
    status: "Not Started",
    notices: [],
    progress: 0,
    lastApplicantTouch: "–",
    lastAgentTouch: "–",
    annualGrossIncome: 34200,
    adjustedAnnualIncome: 30600,
    ttp: 765,                   // 30% of $30,600/12
    contractRent: 1400,
    utilityAllowance: 160,
    grossRent: 1560,
    tenantRent: 605,            // 765 - 160
    hap: 635,                   // 1400 - 765
    tracsStatus: "Not Submitted",
    eivStatus: "Not Started",
  },

  // ── 12 ── Annual Recert · Submitted
  {
    id: "500",
    building: "Greenview Apartments",
    unit: "501",
    tenants: [
      { name: "Jennifer Martinez", isPrimary: true },
      { name: "Carlos Martinez" },
    ],
    programs: ["Section 8 PBRA", "LIHTC 60%"],
    hapContractNumber: "HAP-TX-2023-0014",
    certificationType: "Annual Recertification",
    effectiveDate: "Jul 01, 2025",
    certificationDueDate: "Jul 01, 2026",
    status: "Submitted",
    notices: [
      { type: "120d", sentDate: "Mar 01, 2026" },
    ],
    progress: 92,
    lastApplicantTouch: "Feb 18, 3:45 PM",
    lastAgentTouch: "Feb 20, 9:15 AM",
    annualGrossIncome: 29400,
    adjustedAnnualIncome: 25800,
    ttp: 645,                   // 30% of $25,800/12
    contractRent: 1250,
    utilityAllowance: 140,
    grossRent: 1390,
    tenantRent: 505,            // 645 - 140
    hap: 605,                   // 1250 - 645
    tracsStatus: "Pending",
    tracsSubmission: {
      status: "Pending",
      recordType: "MAT30",
      submissionDate: "Feb 20, 2026",
      errorCodes: [],
      resubmissionCount: 0,
    },
    eivStatus: "Reviewed",
    eivRecord: {
      status: "Reviewed",
      reportPulledDate: "Feb 01, 2026",
      reviewedDate: "Feb 10, 2026",
      discrepancies: [],
    },
  },

  // ── 13 ── Move-In · Not Started
  {
    id: "501",
    building: "Parkside Towers",
    unit: "18A",
    tenants: [
      { name: "David Chen", isPrimary: true },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-CA-2025-0008",
    certificationType: "Move-In Certification",
    effectiveDate: "Aug 01, 2026",
    certificationDueDate: "Aug 01, 2026",
    status: "Not Started",
    notices: [],
    progress: 0,
    lastApplicantTouch: "–",
    lastAgentTouch: "–",
    annualGrossIncome: 20400,
    adjustedAnnualIncome: 20400,
    ttp: 510,                   // 30% of $20,400/12
    contractRent: 1100,
    utilityAllowance: 105,
    grossRent: 1205,
    tenantRent: 405,            // 510 - 105
    hap: 590,                   // 1100 - 510
    tracsStatus: "Not Submitted",
    eivStatus: "Not Started",
  },

  // ── 14 ── Interim Recert · Certification Started (EIV discrepancy)
  {
    id: "502",
    building: "Meadow Lane",
    unit: "7",
    tenants: [
      { name: "Sarah Thompson", isPrimary: true },
      { name: "James Thompson" },
      { name: "Emily Thompson" },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-OH-2022-0041",
    certificationType: "Interim Recertification",
    effectiveDate: "Jun 01, 2026",
    certificationDueDate: "Jun 01, 2026",
    status: "Certification Started",
    notices: [
      { type: "interim-trigger", sentDate: "Feb 01, 2026" },
      { type: "eiv", sentDate: "Feb 15, 2026" },
    ],
    progress: 55,
    lastApplicantTouch: "Feb 22, 11:30 AM",
    lastAgentTouch: "Feb 23, 2:00 PM",
    annualGrossIncome: 27600,
    adjustedAnnualIncome: 20400, // minus $7,200 in dependent deductions (3-person family)
    ttp: 510,                   // 30% of $20,400/12
    contractRent: 1350,
    utilityAllowance: 175,
    grossRent: 1525,
    tenantRent: 335,            // 510 - 175
    hap: 840,                   // 1350 - 510
    tracsStatus: "Not Submitted",
    eivStatus: "Report Pulled",
    eivRecord: {
      status: "Report Pulled",
      reportPulledDate: "Feb 14, 2026",
      discrepancies: [
        {
          type: "Wages",
          reportedAmount: 27600,
          eivAmount: 33600,
          difference: 6000,
          resolved: false,
        },
      ],
    },
  },

  // ── 15 ── Annual Recert · Approved · Full notice set
  {
    id: "503",
    building: "Birchwood Commons",
    unit: "302",
    tenants: [
      { name: "Robert Williams", isPrimary: true },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-IL-2018-0099",
    certificationType: "Annual Recertification",
    effectiveDate: "Apr 01, 2025",
    certificationDueDate: "Apr 01, 2026",
    status: "Approved",
    notices: [
      { type: "120d", sentDate: "Dec 01, 2025" },
      { type: "90d", sentDate: "Jan 01, 2026" },
      { type: "60d", sentDate: "Feb 01, 2026" },
      { type: "30d", sentDate: "Mar 01, 2026" },
    ],
    progress: 100,
    lastApplicantTouch: "Jan 10, 4:00 PM",
    lastAgentTouch: "Jan 15, 10:30 AM",
    annualGrossIncome: 16200,   // SSA + small pension
    adjustedAnnualIncome: 13200, // minus $3,000 elderly deduction
    ttp: 330,                   // 30% of $13,200/12
    contractRent: 925,
    utilityAllowance: 88,
    grossRent: 1013,
    tenantRent: 242,            // 330 - 88
    hap: 595,                   // 925 - 330
    tracsStatus: "Accepted",
    tracsSubmission: {
      status: "Accepted",
      recordType: "MAT30",
      submissionDate: "Jan 12, 2026",
      batchProcessingDate: "Jan 13, 2026",
      acceptanceDate: "Jan 14, 2026",
      errorCodes: [],
      resubmissionCount: 0,
    },
    eivStatus: "Discrepancies Resolved",
    eivRecord: {
      status: "Discrepancies Resolved",
      reportPulledDate: "Dec 10, 2025",
      reviewedDate: "Dec 22, 2025",
      discrepancies: [],
    },
  },

  // ── 16 ── Annual Recert · Needs Correction (TRACS Error — SSN mismatch)
  {
    id: "504",
    building: "Riverdale Heights",
    unit: "9D",
    tenants: [
      { name: "Michelle Lee", isPrimary: true },
      { name: "Kevin Lee" },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-GA-2021-0057",
    certificationType: "Annual Recertification",
    effectiveDate: "Jun 01, 2025",
    certificationDueDate: "Jun 01, 2026",
    status: "TRACS Error",
    notices: [
      { type: "120d", sentDate: "Feb 01, 2026" },
    ],
    progress: 80,
    lastApplicantTouch: "Feb 25, 9:00 AM",
    lastAgentTouch: "Feb 26, 4:30 PM",
    annualGrossIncome: 32400,
    adjustedAnnualIncome: 28800,
    ttp: 720,                   // 30% of $28,800/12
    contractRent: 1300,
    utilityAllowance: 145,
    grossRent: 1445,
    tenantRent: 575,            // 720 - 145
    hap: 580,                   // 1300 - 720
    tracsStatus: "Error",
    tracsSubmission: {
      status: "Error",
      recordType: "MAT30",
      submissionDate: "Feb 18, 2026",
      batchProcessingDate: "Feb 19, 2026",
      errorCodes: ["E0032 - SSN mismatch on household member"],
      resubmissionCount: 0,
    },
    eivStatus: "Reviewed",
    eivRecord: {
      status: "Reviewed",
      reportPulledDate: "Feb 05, 2026",
      reviewedDate: "Feb 12, 2026",
      discrepancies: [],
    },
  },

  // ── 17 ── Annual Recert · Not Started
  {
    id: "505",
    building: "Autumn Ridge",
    unit: "114",
    tenants: [
      { name: "Patricia Brown", isPrimary: true },
      { name: "DeShawn Brown" },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-VA-2022-0088",
    certificationType: "Annual Recertification",
    effectiveDate: "Sep 01, 2025",
    certificationDueDate: "Sep 01, 2026",
    status: "Not Started",
    notices: [],
    progress: 0,
    lastApplicantTouch: "–",
    lastAgentTouch: "–",
    annualGrossIncome: 23400,
    adjustedAnnualIncome: 19800,
    ttp: 495,                   // 30% of $19,800/12
    contractRent: 1150,
    utilityAllowance: 120,
    grossRent: 1270,
    tenantRent: 375,            // 495 - 120
    hap: 655,                   // 1150 - 495
    tracsStatus: "Not Submitted",
    eivStatus: "Not Started",
  },

  // ── 18 ── Annual Recert · Needs Correction (income discrepancy)
  {
    id: "506",
    building: "Creekside Village",
    unit: "205B",
    tenants: [
      { name: "Thomas Anderson", isPrimary: true },
      { name: "Lisa Anderson" },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-WA-2020-0065",
    certificationType: "Annual Recertification",
    effectiveDate: "Jun 01, 2025",
    certificationDueDate: "Jun 01, 2026",
    status: "Needs Correction",
    notices: [
      { type: "120d", sentDate: "Feb 01, 2026" },
      { type: "90d", sentDate: "Mar 01, 2026" },
      { type: "eiv", sentDate: "Mar 05, 2026" },
    ],
    progress: 78,
    lastApplicantTouch: "Feb 20, 2:30 PM",
    lastAgentTouch: "Feb 22, 11:00 AM",
    annualGrossIncome: 30000,
    adjustedAnnualIncome: 26400,
    ttp: 660,                   // 30% of $26,400/12
    contractRent: 1250,
    utilityAllowance: 135,
    grossRent: 1385,
    tenantRent: 525,            // 660 - 135
    hap: 590,                   // 1250 - 660
    tracsStatus: "Not Submitted",
    eivStatus: "Report Pulled",
    eivRecord: {
      status: "Report Pulled",
      reportPulledDate: "Mar 01, 2026",
      discrepancies: [
        {
          type: "Wages",
          reportedAmount: 30000,
          eivAmount: 38400,
          difference: 8400,
          resolved: false,
        },
      ],
    },
  },

  // ── 19 ── Move-In · Certification Started
  {
    id: "507",
    building: "Sunflower Estates",
    unit: "8",
    tenants: [
      { name: "Nancy Wilson", isPrimary: true },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-AZ-2025-0022",
    certificationType: "Move-In Certification",
    effectiveDate: "Jun 01, 2026",
    certificationDueDate: "Jun 01, 2026",
    status: "Certification Started",
    notices: [],
    progress: 35,
    lastApplicantTouch: "Feb 24, 10:15 AM",
    lastAgentTouch: "Feb 25, 1:45 PM",
    annualGrossIncome: 14400,
    adjustedAnnualIncome: 11400, // elderly deduction
    ttp: 285,                   // 30% of $11,400/12
    contractRent: 925,
    utilityAllowance: 78,
    grossRent: 1003,
    tenantRent: 207,            // 285 - 78
    hap: 640,                   // 925 - 285
    tracsStatus: "Not Submitted",
    eivStatus: "Not Started",
  },

  // ── 20 ── Annual Recert · Submitted
  {
    id: "508",
    building: "Harbor View",
    unit: "1502",
    tenants: [
      { name: "Daniel Kim", isPrimary: true },
      { name: "Susan Kim" },
      { name: "Brian Kim" },
    ],
    programs: ["Section 8 PBRA", "LIHTC 60%"],
    hapContractNumber: "HAP-HI-2019-0003",
    certificationType: "Annual Recertification",
    effectiveDate: "Aug 01, 2025",
    certificationDueDate: "Aug 01, 2026",
    status: "Submitted",
    notices: [
      { type: "120d", sentDate: "Apr 01, 2026" },
    ],
    progress: 95,
    lastApplicantTouch: "Feb 23, 5:00 PM",
    lastAgentTouch: "Feb 24, 8:45 AM",
    annualGrossIncome: 33600,
    adjustedAnnualIncome: 26400, // minus $7,200 dependents (3-person)
    ttp: 660,                   // 30% of $26,400/12
    contractRent: 1450,
    utilityAllowance: 190,
    grossRent: 1640,
    tenantRent: 470,            // 660 - 190
    hap: 790,                   // 1450 - 660
    tracsStatus: "Pending",
    tracsSubmission: {
      status: "Pending",
      recordType: "MAT30",
      submissionDate: "Feb 24, 2026",
      errorCodes: [],
      resubmissionCount: 0,
    },
    eivStatus: "Reviewed",
    eivRecord: {
      status: "Reviewed",
      reportPulledDate: "Feb 10, 2026",
      reviewedDate: "Feb 18, 2026",
      discrepancies: [],
    },
  },

  // ── 21 ── Interim Recert · Approved (EIV discrepancy resolved)
  {
    id: "509",
    building: "Westgate Plaza",
    unit: "422",
    tenants: [
      { name: "Amanda Davis", isPrimary: true },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-CO-2021-0044",
    certificationType: "Interim Recertification",
    effectiveDate: "Apr 01, 2026",
    certificationDueDate: "Apr 01, 2026",
    status: "Approved",
    notices: [
      { type: "interim-trigger", sentDate: "Feb 10, 2026" },
    ],
    progress: 100,
    lastApplicantTouch: "Jan 15, 1:30 PM",
    lastAgentTouch: "Jan 18, 9:00 AM",
    annualGrossIncome: 21600,
    adjustedAnnualIncome: 18600,
    ttp: 465,                   // 30% of $18,600/12
    contractRent: 1050,
    utilityAllowance: 95,
    grossRent: 1145,
    tenantRent: 370,            // 465 - 95
    hap: 585,                   // 1050 - 465
    tracsStatus: "Accepted",
    tracsSubmission: {
      status: "Accepted",
      recordType: "MAT30",
      submissionDate: "Jan 16, 2026",
      batchProcessingDate: "Jan 17, 2026",
      acceptanceDate: "Jan 18, 2026",
      errorCodes: [],
      resubmissionCount: 0,
    },
    eivStatus: "Discrepancies Resolved",
    eivRecord: {
      status: "Discrepancies Resolved",
      reportPulledDate: "Jan 05, 2026",
      reviewedDate: "Jan 10, 2026",
      discrepancies: [
        {
          type: "SSDI",
          reportedAmount: 12000,
          eivAmount: 14400,
          difference: 2400,
          resolved: true,
          resolvedDate: "Jan 14, 2026",
          resolvedBy: "SSA award letter confirmed updated benefit amount",
        },
      ],
    },
  },

  // ── 22 ── Annual Recert · Not Started
  {
    id: "510",
    building: "Orchard Hills",
    unit: "67",
    tenants: [
      { name: "Christopher Moore", isPrimary: true },
      { name: "Jessica Moore" },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-MN-2022-0071",
    certificationType: "Annual Recertification",
    effectiveDate: "Sep 01, 2025",
    certificationDueDate: "Sep 01, 2026",
    status: "Not Started",
    notices: [],
    progress: 0,
    lastApplicantTouch: "–",
    lastAgentTouch: "–",
    annualGrossIncome: 27000,
    adjustedAnnualIncome: 23400,
    ttp: 585,                   // 30% of $23,400/12
    contractRent: 1175,
    utilityAllowance: 125,
    grossRent: 1300,
    tenantRent: 460,            // 585 - 125
    hap: 590,                   // 1175 - 585
    tracsStatus: "Not Submitted",
    eivStatus: "Not Started",
  },

  // ── 23 ── Annual Recert · Certification Started (TRACS Resubmitted)
  {
    id: "511",
    building: "Silver Lake Apartments",
    unit: "310",
    tenants: [
      { name: "Elizabeth Taylor", isPrimary: true },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-FL-2020-0038",
    certificationType: "Annual Recertification",
    effectiveDate: "Jun 01, 2025",
    certificationDueDate: "Jun 01, 2026",
    status: "Certification Started",
    notices: [
      { type: "120d", sentDate: "Feb 01, 2026" },
      { type: "90d", sentDate: "Mar 01, 2026" },
    ],
    progress: 62,
    lastApplicantTouch: "Feb 25, 4:15 PM",
    lastAgentTouch: "Feb 26, 10:00 AM",
    annualGrossIncome: 19200,
    adjustedAnnualIncome: 16200,
    ttp: 405,                   // 30% of $16,200/12
    contractRent: 975,
    utilityAllowance: 88,
    grossRent: 1063,
    tenantRent: 317,            // 405 - 88
    hap: 570,                   // 975 - 405
    tracsStatus: "Resubmitted",
    tracsSubmission: {
      status: "Resubmitted",
      recordType: "MAT30",
      submissionDate: "Feb 10, 2026",
      batchProcessingDate: "Feb 25, 2026",
      errorCodes: [],
      resubmissionCount: 1,
    },
    eivStatus: "Report Pulled",
    eivRecord: {
      status: "Report Pulled",
      reportPulledDate: "Feb 15, 2026",
      discrepancies: [],
    },
  },

  // ── 24 ── Annual Recert · Submitted
  {
    id: "512",
    building: "Mountain View Terrace",
    unit: "15C",
    tenants: [
      { name: "William Johnson", isPrimary: true },
      { name: "Mary Johnson" },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-OR-2021-0016",
    certificationType: "Annual Recertification",
    effectiveDate: "Jul 01, 2025",
    certificationDueDate: "Jul 01, 2026",
    status: "Submitted",
    notices: [
      { type: "120d", sentDate: "Mar 01, 2026" },
    ],
    progress: 88,
    lastApplicantTouch: "Feb 20, 11:45 AM",
    lastAgentTouch: "Feb 21, 3:30 PM",
    annualGrossIncome: 25800,
    adjustedAnnualIncome: 22200,
    ttp: 555,                   // 30% of $22,200/12
    contractRent: 1150,
    utilityAllowance: 118,
    grossRent: 1268,
    tenantRent: 437,            // 555 - 118
    hap: 595,                   // 1150 - 555
    tracsStatus: "Pending",
    tracsSubmission: {
      status: "Pending",
      recordType: "MAT30",
      submissionDate: "Feb 21, 2026",
      errorCodes: [],
      resubmissionCount: 0,
    },
    eivStatus: "Reviewed",
    eivRecord: {
      status: "Reviewed",
      reportPulledDate: "Feb 05, 2026",
      reviewedDate: "Feb 12, 2026",
      discrepancies: [],
    },
  },

  // ── 25 ── Move-Out/Termination · TRACS Accepted
  {
    id: "513",
    building: "Pinecrest Manor",
    unit: "201",
    tenants: [
      { name: "Richard White", isPrimary: true },
    ],
    programs: ["Section 8 PBRA"],
    hapContractNumber: "HAP-NC-2019-0060",
    certificationType: "Move-Out/Termination",
    effectiveDate: "Mar 01, 2026",
    certificationDueDate: "Mar 01, 2026",
    status: "TRACS Accepted",
    notices: [],
    progress: 100,
    lastApplicantTouch: "Feb 28, 3:00 PM",
    lastAgentTouch: "Mar 01, 9:00 AM",
    // Final month figures carried forward from prior cert
    annualGrossIncome: 20400,
    adjustedAnnualIncome: 17400,
    ttp: 435,
    contractRent: 1000,
    utilityAllowance: 90,
    grossRent: 1090,
    tenantRent: 345,
    hap: 565,
    tracsStatus: "Accepted",
    tracsSubmission: {
      status: "Accepted",
      recordType: "MAT15",
      submissionDate: "Mar 01, 2026",
      batchProcessingDate: "Mar 02, 2026",
      acceptanceDate: "Mar 03, 2026",
      errorCodes: [],
      resubmissionCount: 0,
    },
    eivStatus: "Reviewed",
    eivRecord: {
      status: "Reviewed",
      reportPulledDate: "Feb 25, 2026",
      reviewedDate: "Feb 28, 2026",
      discrepancies: [],
    },
  },
];

export { certifications };

export function addCertification(cert: Certification): void {
  certifications = [...certifications, cert];
}

export function updateCertification(id: string, updates: Partial<Certification>): void {
  certifications = certifications.map((c) =>
    c.id === id ? { ...c, ...updates } : c
  );
}

export function getNextCertificationId(): string {
  const maxId = Math.max(...certifications.map((c) => parseInt(c.id)));
  return String(maxId + 1);
}
