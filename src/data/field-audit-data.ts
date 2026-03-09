// Field Audit Data
// Maps TIC form fields to income sources, calculations, and verification documents

import { garciaHouseholdData } from "./forms/form-types";
import { allVerifications } from "./verification-data";

export type VerificationStatus = "verified" | "pending" | "missing";

export interface CalculationStep {
  label: string;
  value: string;
  detail?: string;
}

export interface LinkedDocument {
  id: string;
  name: string;
  type: string;
  formId?: string; // links to DraftForm.id for opening in PDF viewer
  status: VerificationStatus;
  receivedDate?: string;
  detail?: string; // e.g. "Confirms: $1,633.65 bi-weekly"
}

export interface AuditFieldItem {
  id: string;
  memberName: string;
  source: string;
  annualAmount: number;
  monthlyAmount: number;
  calculation: CalculationStep[];
  documents: LinkedDocument[];
  status: VerificationStatus;
  methodology?: string; // e.g. "24 CFR §5.609(a)"
  note?: string;
}

export interface AuditField {
  id: string;
  label: string; // e.g. "Employment Income"
  ticLine: string; // e.g. "Part III-A"
  category: "income" | "assets" | "rent" | "qualification";
  formValue: number;
  calculatedValue: number;
  hasDiscrepancy: boolean;
  items: AuditFieldItem[];
  priorYearValue?: number;
  priorYearChange?: number; // percentage
  priorYearChangeAmount?: number;
  pageNumber?: number; // TIC form page number for PDF scroll targeting
}

export interface QualificationCheck {
  id: string;
  label: string;
  rule: string;
  threshold: string;
  currentValue: string;
  status: "pass" | "fail" | "warning";
  detail: string;
}

export interface FieldAuditData {
  certificationId: string;
  householdName: string;
  fields: AuditField[];
  qualificationChecks: QualificationCheck[];
  summary: {
    totalFormIncome: number;
    totalCalculatedIncome: number;
    totalFormAssets: number;
    totalCalculatedAssets: number;
    fieldsVerified: number;
    fieldsTotal: number;
    fieldsPending: number;
    hasDiscrepancies: boolean;
  };
}

// Build variant audit data for non-Garcia certifications (Section 8 PBRA)
// Fields reflect PBRA income structure: wages, SSA/SSDI, pension, assets
// Qualification checks use TTP calculation and HAP contract thresholds
function buildVariantAuditData(certificationId: string): FieldAuditData {
  // Variant data keyed by certification ID
  // employment: wages/salary; ss: SSA/SSDI/pension; gifts: other income (alimony, etc.)
  // contractRent/ua: used for TTP/HAP/tenantRent qualification check
  const variants: Record<string, {
    householdName: string;
    employment: number;
    ss: number;
    gifts: number;
    assets: number;
    hasDiscrepancy: boolean;
    contractRent: number;
    ua: number;
    adjustedAnnual: number;
  }> = {
    // 490 — Nick Prentice, Move-In
    "490": { householdName: "Prentice", employment: 18000, ss: 0, gifts: 0, assets: 1200, hasDiscrepancy: false, contractRent: 1050, ua: 100, adjustedAnnual: 18000 },
    // 492 — Cadee Qiu, Interim Recert
    "492": { householdName: "Qiu", employment: 15600, ss: 0, gifts: 0, assets: 800, hasDiscrepancy: false, contractRent: 975, ua: 90, adjustedAnnual: 15600 },
    // 493 — Kelsie Stoutamyer, Annual Recert (SSA only)
    "493": { householdName: "Stoutamyer", employment: 0, ss: 13200, gifts: 0, assets: 2100, hasDiscrepancy: false, contractRent: 900, ua: 85, adjustedAnnual: 10200 },
    // 497 — Arlandra Addams, Interim Recert
    "497": { householdName: "Addams", employment: 24000, ss: 0, gifts: 0, assets: 4500, hasDiscrepancy: false, contractRent: 1050, ua: 100, adjustedAnnual: 21600 },
    // 500 — Jennifer Martinez, Annual Recert
    "500": { householdName: "Martinez", employment: 29400, ss: 0, gifts: 0, assets: 6300, hasDiscrepancy: false, contractRent: 1250, ua: 140, adjustedAnnual: 25800 },
    // 502 — Sarah Thompson, Interim (EIV discrepancy)
    "502": { householdName: "Thompson", employment: 27600, ss: 0, gifts: 0, assets: 3200, hasDiscrepancy: true, contractRent: 1350, ua: 175, adjustedAnnual: 20400 },
    // 503 — Robert Williams, Annual Recert (SSA + pension)
    "503": { householdName: "Williams", employment: 0, ss: 16200, gifts: 0, assets: 2100, hasDiscrepancy: false, contractRent: 925, ua: 88, adjustedAnnual: 13200 },
    // 508 — Daniel Kim, Annual Recert (3-person)
    "508": { householdName: "Kim", employment: 33600, ss: 0, gifts: 0, assets: 5800, hasDiscrepancy: false, contractRent: 1450, ua: 190, adjustedAnnual: 26400 },
    // 509 — Amanda Davis, Interim Recert
    "509": { householdName: "Davis", employment: 0, ss: 21600, gifts: 0, assets: 4200, hasDiscrepancy: false, contractRent: 1050, ua: 95, adjustedAnnual: 18600 },
    // 512 — William Johnson, Annual Recert
    "512": { householdName: "Johnson", employment: 25800, ss: 0, gifts: 0, assets: 3100, hasDiscrepancy: false, contractRent: 1150, ua: 118, adjustedAnnual: 22200 },
  };

  const v = variants[certificationId] || { householdName: "Unknown", employment: 24000, ss: 0, gifts: 0, assets: 3000, hasDiscrepancy: false, contractRent: 1000, ua: 100, adjustedAnnual: 21600 };
  const totalIncome = v.employment + v.ss + v.gifts;

  const fields: AuditField[] = [
    {
      id: "employment-income",
      label: "Employment Income",
      ticLine: "Part III-A",
      category: "income",
      pageNumber: 1,
      formValue: v.employment,
      calculatedValue: v.employment,
      hasDiscrepancy: false,
      items: [
        {
          id: `emp-${certificationId}`,
          memberName: `${v.householdName} (Head)`,
          source: "Employer",
          annualAmount: v.employment,
          monthlyAmount: Math.round(v.employment / 12),
          calculation: [
            { label: "Monthly amount", value: `$${Math.round(v.employment / 12).toLocaleString()}/mo` },
            { label: "Annualized", value: "x 12" },
            { label: "Total", value: `$${v.employment.toLocaleString()}` },
          ],
          documents: [
            {
              id: `voe-${certificationId}`,
              name: `VOE - Employer`,
              type: "VOE",
              status: v.hasDiscrepancy ? "pending" : "verified",
              receivedDate: v.hasDiscrepancy ? undefined : "Jan 15, 2026",
              detail: v.hasDiscrepancy
                ? `EIV shows $${(v.employment + 6000).toLocaleString()}/yr — discrepancy unresolved`
                : `Confirms: $${v.employment.toLocaleString()}/yr`,
            },
          ],
          status: v.hasDiscrepancy ? "pending" : "verified",
          methodology: "Monthly x 12 per HUD Handbook 4350.3 §5-6",
        },
      ],
      priorYearValue: Math.round(v.employment * 0.95),
      priorYearChange: 5.3,
      priorYearChangeAmount: Math.round(v.employment * 0.05),
    },
    {
      id: "social-security",
      label: "Social Security",
      ticLine: "Part III-B",
      category: "income",
      pageNumber: 1,
      formValue: v.ss,
      calculatedValue: v.ss,
      hasDiscrepancy: false,
      items: v.ss > 0
        ? [
            {
              id: `ss-${certificationId}`,
              memberName: `${v.householdName} (Head)`,
              source: "Social Security Administration",
              annualAmount: v.ss,
              monthlyAmount: Math.round(v.ss / 12),
              calculation: [
                { label: "Monthly benefit", value: `$${Math.round(v.ss / 12).toLocaleString()}/mo` },
                { label: "Annualized", value: "x 12" },
                { label: "Total", value: `$${v.ss.toLocaleString()}` },
              ],
              documents: [
                {
                  id: `ssa-${certificationId}`,
                  name: "SSA Benefit Letter 2026",
                  type: "SSA Benefit Letter",
                  status: "verified",
                  receivedDate: "Jan 8, 2026",
                  detail: `Confirms: $${Math.round(v.ss / 12).toLocaleString()}/mo`,
                },
              ],
              status: "verified",
              methodology: "Monthly SSA/SSDI benefit x 12 per HUD 4350.3 §5-6(b)",
            },
          ]
        : [],
    },
    {
      id: "cash-gifts",
      label: "Cash Gifts",
      ticLine: "Part III-D",
      category: "income",
      pageNumber: 1,
      formValue: v.gifts,
      calculatedValue: v.gifts,
      hasDiscrepancy: false,
      items: v.gifts > 0
        ? [
            {
              id: `gift-${certificationId}`,
              memberName: `${v.householdName} (Co-Head)`,
              source: "Family Member",
              annualAmount: v.gifts,
              monthlyAmount: Math.round(v.gifts / 12),
              calculation: [
                { label: "Monthly gift", value: `$${Math.round(v.gifts / 12).toLocaleString()}/mo` },
                { label: "Annualized", value: "x 12" },
                { label: "Total", value: `$${v.gifts.toLocaleString()}` },
              ],
              documents: [
                {
                  id: `gift-doc-${certificationId}`,
                  name: "Notarized Gift Letter",
                  type: "Gift Letter",
                  status: v.hasDiscrepancy ? "pending" : "verified",
                  detail: `$${Math.round(v.gifts / 12)}/mo from family`,
                },
              ],
              status: v.hasDiscrepancy ? "pending" : "verified",
              methodology: "Regular recurring gift x 12",
            },
          ]
        : [],
    },
    {
      id: "other-income",
      label: "Other Income",
      ticLine: "Part III-D",
      category: "income",
      pageNumber: 1,
      formValue: 0,
      calculatedValue: 0,
      hasDiscrepancy: false,
      items: [],
    },
    {
      id: "total-income",
      label: "Total Annual Income",
      ticLine: "Part V",
      category: "income",
      pageNumber: 2,
      formValue: v.hasDiscrepancy ? totalIncome + 500 : totalIncome,
      calculatedValue: totalIncome,
      hasDiscrepancy: v.hasDiscrepancy,
      items: [],
      priorYearValue: Math.round(totalIncome * 0.92),
      priorYearChange: 8.7,
      priorYearChangeAmount: totalIncome - Math.round(totalIncome * 0.92),
    },
    {
      id: "total-assets",
      label: "Total Assets",
      ticLine: "Part IV",
      category: "assets",
      pageNumber: 2,
      formValue: v.assets,
      calculatedValue: v.assets,
      hasDiscrepancy: false,
      items: [
        {
          id: `asset-${certificationId}`,
          memberName: `${v.householdName} (Head)`,
          source: "Bank Account",
          annualAmount: Math.round(v.assets * 0.003),
          monthlyAmount: v.assets,
          calculation: [
            { label: "Account balance", value: `$${v.assets.toLocaleString()}` },
            { label: "Actual income", value: `$${Math.round(v.assets * 0.003).toLocaleString()}/yr` },
            { label: "HOTMA threshold", value: "$50,000", detail: "Total assets below threshold - no imputed income" },
          ],
          documents: [],
          status: "verified",
          methodology: "Under $50,000 threshold per HOTMA - actual income used",
          note: "Self-certified under $5,000 asset certification",
        },
      ],
      priorYearValue: Math.round(v.assets * 0.9),
      priorYearChange: 11.1,
      priorYearChangeAmount: v.assets - Math.round(v.assets * 0.9),
    },
    {
      id: "hap-ttp-calculation",
      label: "HAP / TTP Calculation",
      ticLine: "Part V",
      category: "rent",
      pageNumber: 2,
      formValue: (() => {
        const ttp = Math.max(
          Math.round((v.adjustedAnnual / 12) * 0.30),
          Math.round((totalIncome / 12) * 0.10),
          25
        );
        return Math.max(ttp - v.ua, 0);
      })(),
      calculatedValue: (() => {
        const ttp = Math.max(
          Math.round((v.adjustedAnnual / 12) * 0.30),
          Math.round((totalIncome / 12) * 0.10),
          25
        );
        return Math.max(ttp - v.ua, 0);
      })(),
      hasDiscrepancy: false,
      items: [
        {
          id: `hap-${certificationId}`,
          memberName: "Household",
          source: "HAP / TTP Calculation",
          annualAmount: (() => {
            const ttp = Math.max(
              Math.round((v.adjustedAnnual / 12) * 0.30),
              Math.round((totalIncome / 12) * 0.10),
              25
            );
            return Math.max(ttp - v.ua, 0) * 12;
          })(),
          monthlyAmount: (() => {
            const ttp = Math.max(
              Math.round((v.adjustedAnnual / 12) * 0.30),
              Math.round((totalIncome / 12) * 0.10),
              25
            );
            return Math.max(ttp - v.ua, 0);
          })(),
          calculation: (() => {
            const ttp = Math.max(
              Math.round((v.adjustedAnnual / 12) * 0.30),
              Math.round((totalIncome / 12) * 0.10),
              25
            );
            const tenantRent = Math.max(ttp - v.ua, 0);
            const hap = Math.max(v.contractRent - ttp, 0);
            return [
              { label: "Adjusted annual income", value: `$${v.adjustedAnnual.toLocaleString()}/yr` },
              { label: "30% of adjusted monthly", value: `$${Math.round((v.adjustedAnnual / 12) * 0.30)}/mo` },
              { label: "10% of gross monthly", value: `$${Math.round((totalIncome / 12) * 0.10)}/mo` },
              { label: "Minimum rent", value: "$25/mo" },
              { label: "TTP (highest prong)", value: `$${ttp}/mo` },
              { label: "Utility allowance", value: `-$${v.ua}/mo` },
              { label: "Tenant rent (TTP − UA)", value: `$${tenantRent}/mo` },
              { label: "Contract rent", value: `$${v.contractRent}/mo` },
              { label: "HAP (Contract Rent − TTP)", value: `$${hap}/mo`, detail: "HUD subsidy paid to owner" },
            ];
          })(),
          documents: [],
          status: "verified",
          methodology: "TTP = max(30% adj. monthly, 10% gross monthly, $25 min) per HUD 4350.3 §5-8",
        },
      ],
    },
  ];

  const allItems = fields.flatMap((f) => f.items);
  const verifiedCount = allItems.filter((i) => i.status === "verified").length;
  const pendingCount = allItems.filter((i) => i.status === "pending").length;

  // Compute PBRA financial figures for qualification checks
  const ttp = Math.max(
    Math.round((v.adjustedAnnual / 12) * 0.30),
    Math.round((totalIncome / 12) * 0.10),
    25
  );
  const tenantRent = Math.max(ttp - v.ua, 0);
  const hap = Math.max(v.contractRent - ttp, 0);
  const grossRent = v.contractRent + v.ua;

  return {
    certificationId,
    householdName: v.householdName,
    fields,
    qualificationChecks: [
      {
        id: "eiv-check",
        label: "EIV Income Verification",
        rule: "EIV report required for all adult household members",
        threshold: "HUD-9887 consent on file",
        currentValue: v.hasDiscrepancy ? "Discrepancy unresolved" : "EIV reviewed — no discrepancies",
        status: v.hasDiscrepancy ? "warning" : "pass",
        detail: v.hasDiscrepancy
          ? `EIV wage discrepancy detected — employer VOE pending resolution`
          : "EIV report pulled and reviewed; income consistent with reported amounts",
      },
      {
        id: "ttp-check",
        label: "TTP Calculation",
        rule: "TTP = max(30% adj. monthly, 10% gross monthly, $25 min)",
        threshold: `$${ttp}/mo`,
        currentValue: `$${ttp}/mo`,
        status: "pass",
        detail: `Tenant rent: $${tenantRent}/mo | HAP: $${hap}/mo | Gross rent: $${grossRent}/mo`,
      },
      {
        id: "hap-contract-check",
        label: "HAP Contract Compliance",
        rule: "HAP = Contract Rent − TTP; Gross Rent ≤ Comparable Market Rent",
        threshold: `Contract rent $${v.contractRent}/mo`,
        currentValue: `HAP $${hap}/mo`,
        status: hap > 0 ? "pass" : "warning",
        detail: hap > 0
          ? `HAP subsidy of $${hap}/mo within contract limits`
          : "TTP exceeds contract rent — verify income calculation",
      },
      {
        id: "asset-threshold",
        label: "Asset Threshold",
        rule: "HOTMA $50,000 threshold",
        threshold: "$50,000",
        currentValue: `$${v.assets.toLocaleString()}`,
        status: v.assets < 50000 ? "pass" : "warning",
        detail: v.assets < 50000 ? "Below threshold — no additional asset documentation required" : "Above threshold — detailed asset documentation required per HOTMA",
      },
    ],
    summary: {
      totalFormIncome: v.hasDiscrepancy ? totalIncome + 6000 : totalIncome,
      totalCalculatedIncome: totalIncome,
      totalFormAssets: v.assets,
      totalCalculatedAssets: v.assets,
      fieldsVerified: verifiedCount,
      fieldsTotal: allItems.length,
      fieldsPending: pendingCount,
      hasDiscrepancies: v.hasDiscrepancy,
    },
  };
}

// Registry for paper cert IDs that should use full Garcia demo data
const paperCertIds = new Set<string>();

export function registerPaperCert(certId: string): void {
  paperCertIds.add(certId);
}

// Build the audit data from household and verification data
export function buildFieldAuditData(certificationId: string = "489"): FieldAuditData {
  // For non-Garcia certifications (unless paper cert registered), return variant data
  if (certificationId !== "489" && !paperCertIds.has(certificationId)) {
    return buildVariantAuditData(certificationId);
  }

  const hh = garciaHouseholdData;
  const verifications = allVerifications;

  // Find verification for a given applicant + type
  const findVerification = (applicantName: string, type: string) =>
    verifications.find(
      (v) =>
        v.applicant === applicantName &&
        v.type.toLowerCase().includes(type.toLowerCase())
    );

  // Employment income field
  const employmentSources = hh.incomeSources.filter(
    (s) => s.type === "employment"
  );
  const employmentItems: AuditFieldItem[] = employmentSources.map((src) => {
    const voe = findVerification(src.memberName, "VOE");
    const isVerified = voe?.status === "Received";

    const calcSteps: CalculationStep[] = [];
    if (src.payFrequency === "bi-weekly") {
      const biweeklyRate = src.annualAmount / 26;
      calcSteps.push(
        { label: "Gross pay", value: `$${biweeklyRate.toFixed(2)} bi-weekly` },
        { label: "Pay periods/yr", value: "x 26" },
        {
          label: "Annualized",
          value: `$${biweeklyRate.toFixed(2)} x 26 = $${(biweeklyRate * 26).toFixed(2)}`,
        },
        { label: "Rounded", value: `$${src.annualAmount.toLocaleString()}` }
      );
    } else {
      calcSteps.push(
        {
          label: "Monthly amount",
          value: `$${src.monthlyAmount.toLocaleString()}/mo`,
        },
        { label: "Annualized", value: `x 12` },
        {
          label: "Total",
          value: `$${src.annualAmount.toLocaleString()}`,
        }
      );
    }

    const docs: LinkedDocument[] = [];
    if (voe) {
      docs.push({
        id: voe.id,
        name: `VOE - ${src.employer || src.source}`,
        type: "VOE",
        formId:
          src.memberName === "Riccardo Garcia"
            ? "voe-form-riccardo"
            : undefined,
        status: isVerified ? "verified" : "pending",
        receivedDate: voe.receivedDate,
        detail: isVerified
          ? `Confirms: $${src.annualAmount.toLocaleString()}/yr`
          : `Requested ${voe.requestedDate}`,
      });
    }

    // Add paystubs for Riccardo
    if (src.memberName === "Riccardo Garcia") {
      docs.push(
        {
          id: "ps-1",
          name: "Paystub #1 - 01/12/2025",
          type: "Paystub",
          formId: "paystub-1",
          status: "verified",
          receivedDate: "Jan 12, 2025",
          detail: `Gross: $${(src.annualAmount / 26).toFixed(2)}`,
        },
        {
          id: "ps-2",
          name: "Paystub #2 - 12/29/2024",
          type: "Paystub",
          formId: "paystub-2",
          status: "verified",
          receivedDate: "Dec 29, 2024",
          detail: `Gross: $${(src.annualAmount / 26).toFixed(2)}`,
        },
        {
          id: "ps-3",
          name: "Paystub #3 - 12/15/2024",
          type: "Paystub",
          formId: "paystub-3",
          status: "verified",
          receivedDate: "Dec 15, 2024",
          detail: `Gross: $${(src.annualAmount / 26).toFixed(2)}`,
        }
      );
    }

    return {
      id: src.id,
      memberName: src.memberName,
      source: src.employer || src.source,
      annualAmount: src.annualAmount,
      monthlyAmount: src.monthlyAmount,
      calculation: calcSteps,
      documents: docs,
      status: isVerified ? "verified" : "pending",
      methodology:
        src.payFrequency === "bi-weekly"
          ? "Bi-weekly x 26 per 24 CFR §5.609(a)"
          : "Monthly x 12 per 24 CFR §5.609(a)",
    };
  });

  const totalEmployment = employmentSources.reduce(
    (sum, s) => sum + s.annualAmount,
    0
  );

  // Social security field
  const ssSources = hh.incomeSources.filter(
    (s) => s.type === "social-security"
  );
  const ssItems: AuditFieldItem[] = ssSources.map((src) => ({
    id: src.id,
    memberName: src.memberName,
    source: src.source,
    annualAmount: src.annualAmount,
    monthlyAmount: src.monthlyAmount,
    calculation: [
      { label: "Monthly benefit", value: `$${src.monthlyAmount.toLocaleString()}/mo` },
      { label: "Annualized", value: "x 12" },
      { label: "Total", value: `$${src.annualAmount.toLocaleString()}` },
    ],
    documents: [
      {
        id: "ssa-doc",
        name: "SSA Award Letter 2024",
        type: "Award Letter",
        formId: "ssa-letter",
        status: "verified",
        receivedDate: "Jan 6, 2025",
        detail: `Confirms: $${src.monthlyAmount.toLocaleString()}/mo`,
      },
    ],
    status: "verified",
    methodology: "Monthly benefit x 12",
  }));

  const totalSS = ssSources.reduce((sum, s) => sum + s.annualAmount, 0);

  // Cash gifts field
  const giftSources = hh.incomeSources.filter(
    (s) => s.type === "cash-gifts"
  );
  const giftVerification = findVerification("Maria Garcia", "Gift");
  const giftItems: AuditFieldItem[] = giftSources.map((src) => ({
    id: src.id,
    memberName: src.memberName,
    source: `${src.giftGiver} (${src.giftGiverRelationship})`,
    annualAmount: src.annualAmount,
    monthlyAmount: src.monthlyAmount,
    calculation: [
      { label: "Monthly gift", value: `$${src.monthlyAmount.toLocaleString()}/mo` },
      { label: "Annualized", value: "x 12" },
      { label: "Total", value: `$${src.annualAmount.toLocaleString()}` },
    ],
    documents: [
      {
        id: "gift-doc",
        name: "Notarized Gift Letter",
        type: "Gift Letter",
        formId: "gift-letter-form-maria",
        status: giftVerification?.status === "Received" ? "verified" : "pending",
        receivedDate: giftVerification?.receivedDate,
        detail: `From ${src.giftGiver} - $${src.monthlyAmount}/mo`,
      },
    ],
    status: giftVerification?.status === "Received" ? "verified" : "pending",
    methodology: "Regular recurring gift x 12",
  }));

  const totalGifts = giftSources.reduce((sum, s) => sum + s.annualAmount, 0);

  // Assets field
  const assetItems: AuditFieldItem[] = hh.assets.map((asset) => ({
    id: asset.id,
    memberName: asset.memberName,
    source: asset.institution,
    annualAmount: asset.annualIncome || 0,
    monthlyAmount: asset.currentValue,
    calculation: [
      {
        label: "Account balance",
        value: `$${asset.currentValue.toLocaleString()}`,
      },
      {
        label: "Actual income",
        value: `$${(asset.annualIncome || 0).toLocaleString()}/yr`,
      },
      {
        label: "HOTMA threshold",
        value: "$50,000",
        detail: "Total assets below threshold - no imputed income",
      },
    ],
    documents: [],
    status: "verified",
    methodology: "Under $50,000 threshold per HOTMA - actual income used",
    note: "Self-certified under $5,000 asset certification",
  }));

  // PBRA financial calculations for Garcia household (cert 489)
  // TTP = max(30% adj. monthly, 10% gross monthly, $25 min)
  // HAP = contractRent - TTP; tenantRent = TTP - UA (min 0)
  const garciaTTP = 630;          // per certifications.ts cert 489
  const garciaContractRent = 1150;
  const garciaUA = 125;
  const garciaTenantRent = Math.max(garciaTTP - garciaUA, 0); // 505
  const garciaHAP = Math.max(garciaContractRent - garciaTTP, 0); // 520
  const garciaGrossRent = garciaContractRent + garciaUA;         // 1275

  // HAP / TTP calculation field (PBRA-specific)
  const rentItems: AuditFieldItem[] = [
    {
      id: "hap-ttp-calc",
      memberName: "Household",
      source: "HAP / TTP Calculation",
      annualAmount: garciaTenantRent * 12,
      monthlyAmount: garciaTenantRent,
      calculation: [
        {
          label: "Adjusted annual income",
          value: "$25,200/yr",
          detail: "$28,800 gross minus $3,600 dependent deduction",
        },
        {
          label: "30% of adjusted monthly ($25,200/12)",
          value: "$630/mo",
        },
        {
          label: "10% of gross monthly ($28,800/12)",
          value: "$240/mo",
        },
        {
          label: "Minimum rent",
          value: "$25/mo",
        },
        {
          label: "TTP (highest prong)",
          value: `$${garciaTTP}/mo`,
        },
        {
          label: "Utility allowance (2026)",
          value: `-$${garciaUA}/mo`,
        },
        {
          label: "Tenant rent (TTP \u2212 UA)",
          value: `$${garciaTenantRent}/mo`,
        },
        {
          label: "Contract rent (HAP contract HAP-NY-2024-0012)",
          value: `$${garciaContractRent}/mo`,
        },
        {
          label: "HAP (Contract Rent \u2212 TTP)",
          value: `$${garciaHAP}/mo`,
          detail: "HUD subsidy paid directly to owner",
        },
      ],
      documents: [],
      status: "verified",
      methodology: "TTP = max(30% adj. monthly, 10% gross monthly, $25 min) per HUD 4350.3 \u00a75-8",
    },
  ];

  // Build the fields array
  const fields: AuditField[] = [
    {
      id: "employment-income",
      label: "Employment Income",
      ticLine: "Part III-A",
      category: "income",
      pageNumber: 1,
      formValue: totalEmployment,
      calculatedValue: totalEmployment,
      hasDiscrepancy: false,
      items: employmentItems,
      priorYearValue: 42475,
      priorYearChange: 0,
      priorYearChangeAmount: 0,
    },
    {
      id: "social-security",
      label: "Social Security",
      ticLine: "Part III-B",
      category: "income",
      pageNumber: 1,
      formValue: totalSS,
      calculatedValue: totalSS,
      hasDiscrepancy: false,
      items: ssItems,
      priorYearValue: 14400,
      priorYearChange: 0,
      priorYearChangeAmount: 0,
    },
    {
      id: "cash-gifts",
      label: "Cash Gifts",
      ticLine: "Part III-D",
      category: "income",
      pageNumber: 1,
      formValue: totalGifts,
      calculatedValue: totalGifts,
      hasDiscrepancy: false,
      items: giftItems,
      priorYearValue: 0,
      priorYearChange: 100,
      priorYearChangeAmount: totalGifts,
    },
    {
      id: "other-income",
      label: "Other Income",
      ticLine: "Part III-D",
      category: "income",
      pageNumber: 1,
      formValue: 0,
      calculatedValue: 0,
      hasDiscrepancy: false,
      items: [],
    },
    {
      id: "total-income",
      label: "Total Annual Income",
      ticLine: "Part V",
      category: "income",
      pageNumber: 2,
      formValue: hh.totalAnnualIncome,
      calculatedValue:
        totalEmployment + totalSS + totalGifts,
      hasDiscrepancy:
        hh.totalAnnualIncome !==
        totalEmployment + totalSS + totalGifts,
      items: [],
      priorYearValue: 56875,
      priorYearChange: 23.2,
      priorYearChangeAmount: hh.totalAnnualIncome - 56875,
    },
    {
      id: "total-assets",
      label: "Total Assets",
      ticLine: "Part IV",
      category: "assets",
      pageNumber: 2,
      formValue: hh.totalAssetValue,
      calculatedValue: hh.totalAssetValue,
      hasDiscrepancy: false,
      items: assetItems,
      priorYearValue: 3500,
      priorYearChange: 0,
      priorYearChangeAmount: 0,
    },
    {
      id: "hap-ttp-calculation",
      label: "HAP / TTP Calculation",
      ticLine: "Part V",
      category: "rent",
      pageNumber: 2,
      formValue: garciaTenantRent,
      calculatedValue: garciaTenantRent,
      hasDiscrepancy: false,
      items: rentItems,
    },
  ];

  // Qualification checks — Section 8 PBRA (HUD Handbook 4350.3)
  const qualificationChecks: QualificationCheck[] = [
    {
      id: "eiv-check",
      label: "EIV Income Verification",
      rule: "EIV report required for all adult household members (24 CFR 5.233)",
      threshold: "HUD-9887 consent on file",
      currentValue: "EIV reviewed — discrepancy resolved",
      status: "pass",
      detail: "EIV wage discrepancy of $600 resolved via employer VOE (Jan 18, 2026)",
    },
    {
      id: "ttp-check",
      label: "TTP Calculation",
      rule: "TTP = max(30% adj. monthly, 10% gross monthly, $25 min)",
      threshold: `$${garciaTTP}/mo`,
      currentValue: `$${garciaTTP}/mo`,
      status: "pass",
      detail: `Tenant rent: $${garciaTenantRent}/mo | HAP: $${garciaHAP}/mo | Gross rent: $${garciaGrossRent}/mo`,
    },
    {
      id: "hap-contract-check",
      label: "HAP Contract Compliance",
      rule: "HAP = Contract Rent \u2212 TTP; Gross Rent \u2264 Comparable Market Rent",
      threshold: `Contract rent $${garciaContractRent}/mo`,
      currentValue: `HAP $${garciaHAP}/mo`,
      status: "pass",
      detail: `HAP subsidy of $${garciaHAP}/mo; gross rent $${garciaGrossRent}/mo within comparable market rent`,
    },
    {
      id: "asset-threshold",
      label: "Asset Threshold",
      rule: "HOTMA $50,000 threshold",
      threshold: "$50,000",
      currentValue: `$${hh.totalAssetValue.toLocaleString()}`,
      status: hh.totalAssetValue < 50000 ? "pass" : "warning",
      detail:
        hh.totalAssetValue < 50000
          ? "Below threshold \u2014 no additional asset documentation required"
          : "Above threshold \u2014 detailed asset documentation required per HOTMA",
    },
  ];

  // Summary
  const allItems = fields.flatMap((f) => f.items);
  const verifiedCount = allItems.filter((i) => i.status === "verified").length;
  const pendingCount = allItems.filter((i) => i.status === "pending").length;

  return {
    certificationId: hh.certificationId,
    householdName: "Garcia",
    fields,
    qualificationChecks,
    summary: {
      totalFormIncome: hh.totalAnnualIncome,
      totalCalculatedIncome: totalEmployment + totalSS + totalGifts,
      totalFormAssets: hh.totalAssetValue,
      totalCalculatedAssets: hh.totalAssetValue,
      fieldsVerified: verifiedCount,
      fieldsTotal: allItems.length,
      fieldsPending: pendingCount,
      hasDiscrepancies: fields.some((f) => f.hasDiscrepancy),
    },
  };
}
