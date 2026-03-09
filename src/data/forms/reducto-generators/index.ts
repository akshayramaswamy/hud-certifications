// Reducto Instruction Generators
// Generate natural language instructions from household data for Reducto's Edit API

import { HouseholdData, IncomeSource } from '../form-types';

/**
 * Standard formatting instructions for all Reducto form filling
 * Ensures consistent, readable output with black text that fits in form fields
 */
const FORMATTING_INSTRUCTIONS = `
CRITICAL FORMATTING REQUIREMENTS - MUST FOLLOW:
- TEXT COLOR: Use BLACK text (hex #000000) for ALL filled values. NEVER use red, blue, or any other color.
- FONT SIZE: Use 9-10 point font size to fit within form fields. Do NOT use larger fonts that would overflow or get cut off.
- TEXT MUST FIT: Ensure all text fits completely within the form field boundaries without being cut off or overlapping.
- Match the font style (Helvetica or Arial) of existing text in the form.
- If a field is too small for the text, abbreviate appropriately rather than overflow.
`;

/**
 * Format a date string for form display
 */
function formatDate(dateStr: string): string {
  return dateStr; // Already in MM/DD/YYYY or similar format
}

/**
 * Format currency value
 */
function formatCurrency(amount: number): string {
  return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Get the first name from a full name
 */
function getFirstName(fullName: string): string {
  const parts = fullName.split(' ');
  return parts[0] || '';
}

/**
 * Get the last name from a full name
 */
function getLastName(fullName: string): string {
  const parts = fullName.split(' ');
  return parts.slice(1).join(' ') || parts[0] || '';
}

/**
 * Calculate age from date of birth string (MM/DD/YYYY format)
 */
function calculateAge(dateOfBirth: string): number {
  const parts = dateOfBirth.split('/');
  if (parts.length !== 3) return 0;
  const month = parseInt(parts[0], 10);
  const day = parseInt(parts[1], 10);
  const year = parseInt(parts[2], 10);
  const today = new Date();
  const birthDate = new Date(year, month - 1, day);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

/**
 * Generate instructions for the Tenant Income Certification (TIC) form
 * Uses explicit positional references to ensure correct field mapping
 */
export function generateTICInstructions(data: HouseholdData): string {
  const head = data.members.find(m => m.role === 'Head');
  const coHead = data.members.find(m => m.role === 'Co-Head');

  // Group income by member
  const headIncomes = data.incomeSources.filter(i => i.memberId === head?.id);
  const coHeadIncomes = coHead ? data.incomeSources.filter(i => i.memberId === coHead.id) : [];

  // Calculate income totals by type for each member
  const getEmploymentTotal = (memberId: string) => data.incomeSources
    .filter(i => i.memberId === memberId && i.type === 'employment')
    .reduce((sum, i) => sum + i.annualAmount, 0);
  const getSocialSecurityTotal = (memberId: string) => data.incomeSources
    .filter(i => i.memberId === memberId && i.type === 'social-security')
    .reduce((sum, i) => sum + i.annualAmount, 0);
  const getOtherIncomeTotal = (memberId: string) => data.incomeSources
    .filter(i => i.memberId === memberId && !['employment', 'social-security'].includes(i.type))
    .reduce((sum, i) => sum + i.annualAmount, 0);

  // Calculate totals across all members
  const totalEmployment = data.incomeSources
    .filter(i => i.type === 'employment')
    .reduce((sum, i) => sum + i.annualAmount, 0);
  const totalSocialSecurity = data.incomeSources
    .filter(i => i.type === 'social-security')
    .reduce((sum, i) => sum + i.annualAmount, 0);
  const totalOtherIncome = data.incomeSources
    .filter(i => !['employment', 'social-security'].includes(i.type))
    .reduce((sum, i) => sum + i.annualAmount, 0);

  let instructions = `${FORMATTING_INSTRUCTIONS}

=== CRITICAL FIELD MAPPING INSTRUCTIONS ===

IMPORTANT - DO NOT place data incorrectly:
- DO NOT put SSN digits in the "Date of Birth" column - SSN goes ONLY in "SS# Last 4 Digits" column
- DO NOT put age numbers in the "SS# Last 4 Digits" column - ages go ONLY in the "Age" column
- DO NOT put state abbreviation (PA) in the "BIN Address" field - state goes ONLY in "County/State" field
- DO NOT put unit number in the "BIN #" field - BIN # is a building identification number, not unit number
- DO NOT put dates or addresses in dollar amount fields - dollar fields contain ONLY currency values
- DO NOT put names in the "Hshld Mbr #" column - use numbers 1, 2, 3, etc.
- DO NOT put asset values in income total fields - assets and income are separate

=== PAGE 1 ===

## PART I. DEVELOPMENT DATA (Top of Page 1)
Fill each field in the PART I header section:

| Field Name | Exact Value to Enter |
|------------|---------------------|
| Effective Date | ${data.effectiveDate} |
| Move-in Date | (leave blank) |
| Property Name | ${data.propertyName} |
| County/State | ${data.city}, ${data.state} |
| BIN Address | ${data.address} |
| Unit Number | ${data.unitNumber} |
| # Bedrooms | 2 |
| BIN # | (leave blank - this is NOT the unit number) |

## PART II. HOUSEHOLD COMPOSITION TABLE (Page 1)
This is a TABLE with these EXACT columns in order:
Hshld Mbr #, Last Name, First Name, MI, Relationship to Head, Date of Birth, Age, SS# Last 4 Digits, F/T Student

`;

  // Add head of household row
  if (head) {
    const headAge = calculateAge(head.dateOfBirth);
    instructions += `### ROW 1 (First data row after header):
| Column Name | Exact Value |
|-------------|-------------|
| Hshld Mbr # | 1 |
| Last Name | ${getLastName(head.name)} |
| First Name | ${getFirstName(head.name)} |
| MI | (blank) |
| Relationship to Head | Head |
| Date of Birth | ${formatDate(head.dateOfBirth)} |
| Age | ${headAge} |
| SS# Last 4 Digits | ${head.ssnLast4} |
| F/T Student | No |

`;
  }

  // Add co-head row
  if (coHead) {
    const coHeadAge = calculateAge(coHead.dateOfBirth);
    instructions += `### ROW 2 (Second data row):
| Column Name | Exact Value |
|-------------|-------------|
| Hshld Mbr # | 2 |
| Last Name | ${getLastName(coHead.name)} |
| First Name | ${getFirstName(coHead.name)} |
| MI | (blank) |
| Relationship to Head | ${coHead.relationship || 'Spouse'} |
| Date of Birth | ${formatDate(coHead.dateOfBirth)} |
| Age | ${coHeadAge} |
| SS# Last 4 Digits | ${coHead.ssnLast4} |
| F/T Student | No |

`;
  }

  // Part III Income Table
  instructions += `## PART III. GROSS ANNUAL INCOME TABLE (Page 1)
This is a TABLE with these EXACT columns in order:
HH Mbr #, (A) Employment or Wages, (B) Soc. Security/Pensions, (C) Public Assistance, (D) Other Income

IMPORTANT: All values in columns (A), (B), (C), (D) are DOLLAR AMOUNTS ONLY.
DO NOT put dates, names, addresses, or any non-dollar values in these columns.

`;

  if (head) {
    const headEmployment = getEmploymentTotal(head.id);
    const headSocialSecurity = getSocialSecurityTotal(head.id);
    const headOther = getOtherIncomeTotal(head.id);
    instructions += `### ROW 1 (Member 1 - ${head.name}):
| Column | Value |
|--------|-------|
| HH Mbr # | 1 |
| (A) Employment or Wages | $${formatCurrency(headEmployment)} |
| (B) Soc. Security/Pensions | $${formatCurrency(headSocialSecurity)} |
| (C) Public Assistance | $0.00 |
| (D) Other Income | $${formatCurrency(headOther)} |

`;
  }

  if (coHead) {
    const coHeadEmployment = getEmploymentTotal(coHead.id);
    const coHeadSocialSecurity = getSocialSecurityTotal(coHead.id);
    const coHeadOther = getOtherIncomeTotal(coHead.id);
    instructions += `### ROW 2 (Member 2 - ${coHead.name}):
| Column | Value |
|--------|-------|
| HH Mbr # | 2 |
| (A) Employment or Wages | $${formatCurrency(coHeadEmployment)} |
| (B) Soc. Security/Pensions | $${formatCurrency(coHeadSocialSecurity)} |
| (C) Public Assistance | $0.00 |
| (D) Other Income | $${formatCurrency(coHeadOther)} |

`;
  }

  instructions += `### TOTALS ROW (Bottom of Part III table):
| Column | Value |
|--------|-------|
| TOTAL (A) Employment | $${formatCurrency(totalEmployment)} |
| TOTAL (B) Soc. Security | $${formatCurrency(totalSocialSecurity)} |
| TOTAL (C) Public Assistance | $0.00 |
| TOTAL (D) Other Income | $${formatCurrency(totalOtherIncome)} |
| TOTAL INCOME (E) | $${formatCurrency(data.totalAnnualIncome)} |

CRITICAL: The "TOTAL INCOME (E)" field must contain $${formatCurrency(data.totalAnnualIncome)} - this is the sum of all income, NOT asset values.

## PART IV. INCOME FROM ASSETS TABLE (Page 1)
| Field | Value |
|-------|-------|
| Total Cash Value of Assets | $${formatCurrency(data.totalAssetValue)} |
| Total Annual Asset Income | $${formatCurrency(data.assets.reduce((sum, a) => sum + (a.annualIncome || 0), 0))} |
`;

  if (data.totalAssetValue < 5000) {
    instructions += `| Assets under $5,000 checkbox | CHECKED |
`;
  }

  instructions += `
=== PAGE 2 ===

## PART V. DETERMINATION OF INCOME ELIGIBILITY (Page 2)
| Field | Value |
|-------|-------|
| Total Annual Household Income from all sources | $${formatCurrency(data.totalAnnualIncome)} |
| Current Income Limit per Family Size | (leave as pre-printed or blank) |
| Household Size | ${data.members.length} |
| Household Meets Income Restriction | Yes |

CRITICAL: "Total Annual Household Income" must be $${formatCurrency(data.totalAnnualIncome)} - a dollar amount, NOT a date or address.

## PART VI. RENT (Page 2)
| Field | Value |
|-------|-------|
| Tenant Paid Rent | $${formatCurrency(data.tenantRent)} |
| Utility Allowance | $${formatCurrency(data.utilityAllowance)} |
| Other Non-Optional Charges | $0.00 |
| TOTAL TENANT PAYMENT | $${formatCurrency(data.totalTenantPayment)} |

CRITICAL: All Part VI fields contain DOLLAR AMOUNTS ONLY. DO NOT put SSN values, dates, or addresses in these fields.

## PART VII. STUDENT STATUS (Page 2)
| Field | Value |
|-------|-------|
| Are ALL household members full-time students? | No |

## PART VIII. PROGRAM TYPE (Page 2)
| Field | Value |
|-------|-------|
| Section 8 PBRA checkbox | CHECKED |
| Income Limit | ${data.amiLevel} AMI |

## PART IX. CERTIFICATION TYPE (Page 2)
| Field | Value |
|-------|-------|
| Certification Type | ${data.certificationType} |

## SIGNATURES (Page 2)
Leave signature fields blank - these require manual signatures.

=== END OF FORM INSTRUCTIONS ===
`;

  return instructions;
}

/**
 * Generate instructions for the Household Eligibility Questionnaire
 */
export function generateQuestionnaireInstructions(data: HouseholdData): string {
  const head = data.members.find(m => m.role === 'Head');

  // Determine which income types are present
  const hasEmployment = data.incomeSources.some(i => i.type === 'employment');
  const hasSocialSecurity = data.incomeSources.some(i => i.type === 'social-security');
  const hasCashGifts = data.incomeSources.some(i => i.type === 'cash-gifts');
  const hasChildSupport = data.incomeSources.some(i => i.type === 'child-support');
  const hasPension = data.incomeSources.some(i => i.type === 'pension');

  let instructions = `${FORMATTING_INSTRUCTIONS}

Fill this Household Eligibility Questionnaire with the following information:

## Header Information
- Property Name: ${data.propertyName}
- Unit Number: ${data.unitNumber}
- Date: ${data.effectiveDate}
`;

  if (head) {
    instructions += `- Head of Household Name: ${head.name}
`;
  }

  instructions += `
## Income Sources - Check YES for the following:
`;

  if (hasEmployment) {
    instructions += `- Employment/Wages: YES
`;
  } else {
    instructions += `- Employment/Wages: NO
`;
  }

  if (hasSocialSecurity) {
    instructions += `- Social Security/SSI: YES
`;
  } else {
    instructions += `- Social Security/SSI: NO
`;
  }

  if (hasCashGifts) {
    instructions += `- Cash Gifts/Contributions: YES
`;
  } else {
    instructions += `- Cash Gifts/Contributions: NO
`;
  }

  if (hasChildSupport) {
    instructions += `- Child Support/Alimony: YES
`;
  } else {
    instructions += `- Child Support/Alimony: NO
`;
  }

  if (hasPension) {
    instructions += `- Pension/Retirement: YES
`;
  } else {
    instructions += `- Pension/Retirement: NO
`;
  }

  instructions += `
## Asset Information
- Do you have assets totaling $5,000 or more? ${data.totalAssetValue >= 5000 ? 'YES' : 'NO'}
`;

  if (data.assets.length > 0) {
    instructions += `
### Specific Assets - Check YES for:
`;
    const hasCheckingSavings = data.assets.some(a => ['checking', 'savings'].includes(a.type));
    const hasInvestments = data.assets.some(a => ['investment', 'retirement'].includes(a.type));

    if (hasCheckingSavings) {
      instructions += `- Checking/Savings Accounts: YES
`;
    }
    if (hasInvestments) {
      instructions += `- Investments/Retirement Accounts: YES
`;
    }
  }

  instructions += `
## Household Members
- Number of household members: ${data.members.length}
`;

  data.members.forEach((member, index) => {
    instructions += `
### Member ${index + 1}:
- Name: ${member.name}
- Relationship: ${member.role === 'Head' ? 'Head of Household' : member.relationship || member.role}
- Date of Birth: ${formatDate(member.dateOfBirth)}
`;
  });

  return instructions;
}

/**
 * Generate instructions for the Gift Income Verification/Affidavit form
 */
export function generateGiftAffidavitInstructions(data: HouseholdData, incomeSourceId: string): string {
  const giftIncome = data.incomeSources.find(i => i.id === incomeSourceId);

  if (!giftIncome || giftIncome.type !== 'cash-gifts') {
    throw new Error(`Income source ${incomeSourceId} is not a cash gift income`);
  }

  const recipient = data.members.find(m => m.id === giftIncome.memberId);

  if (!recipient) {
    throw new Error(`Could not find member for income source ${incomeSourceId}`);
  }

  const instructions = `${FORMATTING_INSTRUCTIONS}

Fill this Gift Income Verification/Cash Gift Affidavit form with the following information:

## Property Information
- Property Name: ${data.propertyName}
- Unit Number: ${data.unitNumber}
- Address: ${data.address}, ${data.city}, ${data.state} ${data.zip}

## Gift Recipient Information
- Recipient Name: ${recipient.name}
- Recipient Date of Birth: ${formatDate(recipient.dateOfBirth)}
- Recipient Relationship to Head: ${recipient.role === 'Head' ? 'Head of Household' : recipient.relationship || recipient.role}

## Gift Donor Information
- Donor Name: ${giftIncome.giftGiver || 'Unknown'}
- Donor Relationship to Recipient: ${giftIncome.giftGiverRelationship || 'Unknown'}

## Gift Amount Details
- Monthly Gift Amount: $${formatCurrency(giftIncome.monthlyAmount)}
- Annual Gift Amount: $${formatCurrency(giftIncome.annualAmount)}
- Frequency: Monthly
- Gift is: Regular/Recurring (not one-time)

## Certification
- The donor certifies they will provide this gift regularly
- This gift will continue for the next 12 months
- Date: ${data.effectiveDate}

## Notes
- Source description: ${giftIncome.source}
`;

  return instructions;
}

/**
 * Generate instructions for the Under $5,000 Asset Certification form
 */
export function generateAssetCertInstructions(data: HouseholdData): string {
  const head = data.members.find(m => m.role === 'Head');

  // Find the member with assets (typically the head)
  const assetOwnerIds = [...new Set(data.assets.map(a => a.memberId))];
  const primaryAssetOwner = data.members.find(m => assetOwnerIds.includes(m.id)) || head;

  let instructions = `${FORMATTING_INSTRUCTIONS}

Fill this Under $5,000 Asset Certification form with the following information:

## Property Information
- Property Name: ${data.propertyName}
- Unit Number: ${data.unitNumber}
- Address: ${data.address}, ${data.city}, ${data.state} ${data.zip}

## Household Information
- Head of Household: ${head?.name || 'Unknown'}
- Date: ${data.effectiveDate}
- Certification Type: ${data.certificationType}

## Asset Certification
- Total Household Assets: $${formatCurrency(data.totalAssetValue)}
- Check/Select: Assets are UNDER $5,000 (or equivalent checkbox)
`;

  if (data.assets.length > 0) {
    instructions += `
## Asset Details (for reference):
`;
    data.assets.forEach(asset => {
      const owner = data.members.find(m => m.id === asset.memberId);
      instructions += `- ${owner?.name || 'Unknown'}: ${asset.type.charAt(0).toUpperCase() + asset.type.slice(1)} at ${asset.institution} - $${formatCurrency(asset.currentValue)}
`;
    });
  }

  instructions += `
## Certification Statement
- I/We certify that the total cash value of all household assets is less than $5,000
- No assets have been disposed of for less than fair market value in the past 2 years
`;

  if (primaryAssetOwner) {
    instructions += `
## Signature Block
- Print Name: ${primaryAssetOwner.name}
- Date: ${data.effectiveDate}
`;
  }

  return instructions;
}

/**
 * Get the default gift income source ID (first cash-gifts income found)
 */
export function getDefaultGiftIncomeSourceId(data: HouseholdData): string | null {
  const giftIncome = data.incomeSources.find(i => i.type === 'cash-gifts');
  return giftIncome?.id || null;
}
