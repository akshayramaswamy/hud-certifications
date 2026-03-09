// ============================================================
// TRACS Error Code Reference
// Tenant Rental Assistance Certification System (TRACS)
// Common MAT submission error codes with resolution guidance
// ============================================================

export type TRACSErrorSeverity = "warning" | "error" | "critical";

export interface TRACSErrorDefinition {
  /** TRACS error code, e.g. "F023" */
  code: string;
  /** Short human-readable name */
  name: string;
  /** Detailed description of the error condition */
  description: string;
  /** Step-by-step resolution guidance for the property manager */
  resolution: string;
  /** Severity level affecting workflow prioritization */
  severity: TRACSErrorSeverity;
}

/**
 * Map of TRACS error codes to their definitions.
 * Key: error code string (uppercase). Value: TRACSErrorDefinition.
 */
export const TRACS_ERROR_MAP: Record<string, TRACSErrorDefinition> = {
  F023: {
    code: "F023",
    name: "Duplicate Certification",
    description:
      "TRACS has detected that a certification record with the same contract number, unit, tenant, and effective date already exists in the system. Submitting a duplicate will result in rejection to prevent double-counting HAP voucher amounts.",
    resolution:
      "1. Search TRACS/iMAX for the existing certification record using the same contract number and effective date. " +
      "2. If the existing record is correct, void the duplicate submission in your software. " +
      "3. If the existing record contains errors, submit a correction (MAT10 with 'C' action code) rather than a new record. " +
      "4. Contact your PBCA if the duplicate record originated from a prior owner or management agent.",
    severity: "error",
  },

  T018: {
    code: "T018",
    name: "Tenant Not Found",
    description:
      "The tenant Social Security Number (SSN) or Tenant ID submitted on the MAT10 record does not match any tenant in the TRACS tenant database for this contract. This may indicate an SSN entry error, an unregistered tenant, or a name/SSN mismatch.",
    resolution:
      "1. Verify the tenant's SSN against their government-issued ID and signed HUD-9887 consent form. " +
      "2. Confirm the SSN was entered correctly in your property management software (no transpositions). " +
      "3. If the tenant is new to this contract, ensure a Move-In MAT10 was submitted and accepted before subsequent certifications. " +
      "4. If the tenant recently changed their SSN (e.g., DACA, naturalization), contact the Social Security Administration for confirmation and notify your PBCA.",
    severity: "error",
  },

  E042: {
    code: "E042",
    name: "HAP Amount Out of Range",
    description:
      "The Housing Assistance Payment (HAP) amount submitted on the MAT10 exceeds the maximum allowable HAP for the unit under the HAP contract, or is negative. This may indicate a TTP calculation error, an incorrect contract rent, or a utility allowance discrepancy.",
    resolution:
      "1. Recalculate TTP using the four-prong formula: max(30% adjusted monthly, 10% gross monthly, welfare rent, minimum rent). " +
      "2. Verify the contract rent matches the TRACS-approved rent for the unit type and bedroom size. " +
      "3. Confirm the utility allowance used is the current approved schedule — check for any recent UA amendments. " +
      "4. Ensure HAP = Contract Rent − TTP and that the result is ≥ $0. " +
      "5. If a rent increase was approved, confirm the effective date aligns with the certification effective date.",
    severity: "error",
  },

  B007: {
    code: "B007",
    name: "Invalid Certification Type for Unit Status",
    description:
      "The certification type submitted (e.g., Annual Recertification, Move-In) is not valid given the current unit occupancy status in TRACS. For example, submitting an Annual Recertification for a unit that TRACS shows as vacant, or a Move-In for a unit TRACS shows as occupied.",
    resolution:
      "1. Verify the unit's current status in TRACS: occupied, vacant, or terminated. " +
      "2. If TRACS shows the unit as vacant but a tenant is in residence, submit a Move-In certification (MAT10 with 'N' action code) first. " +
      "3. If TRACS still reflects a prior tenant as occupying the unit, ensure that tenant's Move-Out/Termination certification was submitted and accepted. " +
      "4. Match the action code on the MAT10 record to the appropriate certification type per the TRACS Technical Reference Guide.",
    severity: "error",
  },

  C015: {
    code: "C015",
    name: "Contract Rent Mismatch",
    description:
      "The contract rent submitted on the MAT10 record does not match the contract rent on file in TRACS for this unit type and bedroom size. Rents in TRACS are updated only through an approved rent increase or rent comparability study process.",
    resolution:
      "1. Retrieve the current approved contract rent from your HAP contract amendment or TRACS iMAX. " +
      "2. If a rent increase was recently approved, confirm the effective date and update your property management software accordingly. " +
      "3. Do not adjust contract rent manually — all changes must be approved by HUD or your PBCA before submission. " +
      "4. If you believe TRACS contains an error, contact your Contract Administrator with supporting documentation (HAP contract pages, approved rent schedule).",
    severity: "critical",
  },

  I031: {
    code: "I031",
    name: "Income Calculation Error",
    description:
      "TRACS has detected an inconsistency in the income calculation fields on the MAT10 record. Common causes include: Adjusted Annual Income that is greater than Annual Gross Income, a TTP that does not reconcile with the income fields, or income fields left blank when certification type requires them.",
    resolution:
      "1. Verify that Adjusted Annual Income = Annual Gross Income − Total Deductions (cannot exceed gross). " +
      "2. Recalculate all deductions: $480/dependent, $400 elderly/disabled, childcare, disability assistance, and medical (elderly/disabled only, excess over 3% of gross). " +
      "3. Confirm TTP = max(30% × monthly adjusted, 10% × monthly gross, welfare rent, minimum rent). " +
      "4. Ensure all income fields required for the certification type are populated — MAT10 records for Annual Recertification require full income data. " +
      "5. Review EIV report to reconcile any discrepancies between self-reported and verified income.",
    severity: "error",
  },
} as const;

/**
 * Look up a TRACS error definition by code.
 * Returns undefined if the code is not in the reference map.
 */
export function getTRACSError(code: string): TRACSErrorDefinition | undefined {
  return TRACS_ERROR_MAP[code.toUpperCase()];
}

/**
 * Resolve multiple TRACS error codes at once.
 * Returns only recognized codes; unrecognized codes are silently skipped.
 */
export function resolveTRACSErrors(codes: string[]): TRACSErrorDefinition[] {
  return codes
    .map((code) => getTRACSError(code))
    .filter((def): def is TRACSErrorDefinition => def !== undefined);
}

/**
 * Filter errors by severity level.
 */
export function filterByTRACSErrorSeverity(
  errors: TRACSErrorDefinition[],
  severity: TRACSErrorSeverity
): TRACSErrorDefinition[] {
  return errors.filter((e) => e.severity === severity);
}

/** Ordered list of all error codes for display/iteration. */
export const ALL_TRACS_ERROR_CODES = Object.keys(TRACS_ERROR_MAP);
