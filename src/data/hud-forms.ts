// ============================================================
// HUD Forms Reference — Section 8 PBRA
// Forms used in Project-Based Rental Assistance certifications
// ============================================================

export type HUDFormCategory =
  | "certification"     // Owner/tenant certification documents
  | "consent"           // Consent and release-of-information forms
  | "voucher"           // HAP voucher and payment documentation
  | "verification";     // Income/asset verification support forms

export interface HUDForm {
  /** Official HUD form number, e.g. "HUD-50059" */
  id: string;
  /** Official form title */
  name: string;
  /** Plain-language description of the form's purpose */
  description: string;
  /** Whether this form is required for every certification of this type */
  required: boolean;
  /** Functional category for grouping in the UI */
  category: HUDFormCategory;
}

/**
 * All standard HUD forms used in Section 8 PBRA certification workflows.
 * Source: HUD Handbook 4350.3 and associated directives.
 */
export const HUD_FORMS: HUDForm[] = [
  {
    id: "HUD-50059",
    name: "Owner's Certification of Compliance with HUD's Tenant Eligibility and Rent Procedures",
    description:
      "The primary certification form completed by the owner/agent for each assisted unit. Records tenant household composition, income, assets, deductions, TTP, HAP, and contract rent. Submitted to TRACS as part of the MAT10 record and retained in the tenant file per HUD requirements.",
    required: true,
    category: "certification",
  },
  {
    id: "HUD-50059-A",
    name: "Addendum to Owner's Certification of Compliance (Tenant Data)",
    description:
      "Addendum to the HUD-50059 that captures individual tenant-level data for households with multiple members. Documents each household member's name, relationship, date of birth, Social Security Number, and student status. Required when the household has more members than fit on the primary 50059 form.",
    required: false,
    category: "certification",
  },
  {
    id: "HUD-9887",
    name: "Notice and Consent for the Release of Information",
    description:
      "Authorizes HUD and the owner/agent to obtain income and employment information from third-party sources (employers, SSA, financial institutions) for the purpose of determining or verifying eligibility and rent. Must be signed by all adult household members before verification activities begin. Required at move-in and every annual recertification.",
    required: true,
    category: "consent",
  },
  {
    id: "HUD-9887-A",
    name: "Applicant's/Tenant's Consent to the Release of Information",
    description:
      "Companion consent form to HUD-9887, signed directly by the tenant or applicant. This form is provided to and retained by the third-party verifier (employer, bank, etc.) as authorization to release income and asset information. Must accompany every verification request sent to an outside source.",
    required: true,
    category: "consent",
  },
  {
    id: "HUD-52670",
    name: "Housing Assistance Payments (HAP) Voucher",
    description:
      "Monthly HAP payment voucher submitted by the owner to the Contract Administrator or HUD to request payment of housing assistance. Summarizes total HAP due for all assisted units for the billing period. Corresponds to the MAT30 record in TRACS. Required monthly for all units with active HAP contracts.",
    required: true,
    category: "voucher",
  },
  {
    id: "HUD-52670-A",
    name: "Schedule of Tenant Assistance (Part II of HAP Voucher)",
    description:
      "Unit-level detail attachment to the HUD-52670 HAP Voucher. Lists each assisted unit, tenant name, contract rent, TTP, tenant rent, HAP amount, and utility allowance. Provides the line-item breakdown supporting the aggregate HAP amount claimed on the HUD-52670. Required with every HAP voucher submission.",
    required: true,
    category: "voucher",
  },
];

/**
 * Look up a HUD form by its official form number.
 * Returns undefined if not found.
 */
export function getHUDForm(id: string): HUDForm | undefined {
  return HUD_FORMS.find((f) => f.id === id);
}

/**
 * Filter forms by category.
 */
export function getHUDFormsByCategory(category: HUDFormCategory): HUDForm[] {
  return HUD_FORMS.filter((f) => f.category === category);
}

/**
 * Get all required forms.
 */
export function getRequiredHUDForms(): HUDForm[] {
  return HUD_FORMS.filter((f) => f.required);
}

/** Convenience map: form ID → HUDForm for O(1) lookup */
export const HUD_FORMS_BY_ID: Record<string, HUDForm> = Object.fromEntries(
  HUD_FORMS.map((f) => [f.id, f])
);
