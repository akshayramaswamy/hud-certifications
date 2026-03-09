// Mock AI Chat Responses for Section 8 PBRA Certification Assistant
// Provides pre-defined responses based on Garcia household data (Section 8 PBRA context)

import { garciaHouseholdData } from '@/data/forms/form-types';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface SuggestedQuestion {
  id: string;
  text: string;
  category: 'income' | 'assets' | 'comparison' | 'ttp-hap' | 'eiv' | 'tracs';
}

// Suggested questions for the chat interface (Section 8 PBRA)
export const suggestedQuestions: SuggestedQuestion[] = [
  {
    id: 'q1',
    text: 'What is their current income?',
    category: 'income',
  },
  {
    id: 'q2',
    text: 'What was their income last year?',
    category: 'comparison',
  },
  {
    id: 'q3',
    text: 'What are the TTP and HAP amounts?',
    category: 'ttp-hap',
  },
  {
    id: 'q4',
    text: "What's new this year vs last year?",
    category: 'comparison',
  },
  {
    id: 'q5',
    text: 'Are there any EIV discrepancies?',
    category: 'eiv',
  },
  {
    id: 'q6',
    text: 'What is the TRACS submission status?',
    category: 'tracs',
  },
];

// Format currency for display
const formatCurrency = (amount: number): string => {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
};

// Mock responses based on Garcia household data (Section 8 PBRA context)
const responses: Record<string, string> = {
  // Current income queries
  'current income': `**Total Annual Income: ${formatCurrency(garciaHouseholdData.totalAnnualIncome)}**

**Income by Source (HUD-50059 Section 6):**
- **Employment (Riccardo):** ${formatCurrency(42475)} - City of Philadelphia
- **Social Security (Riccardo):** ${formatCurrency(14400)} - Monthly SSA benefit
- **Part-Time Employment (Maria):** ${formatCurrency(9600)} - Target (started Oct 2024)
- **Cash Gifts (Maria):** ${formatCurrency(3600)} - From Rosa Martinez (mother)

The household has 4 income sources across 2 members. All sources verified via EIV and third-party documentation.`,

  // Last year income queries
  'last year income': `**2024 Annual Income: $56,875**

**Income Sources (2024 Certification):**
- Employment (Riccardo): $40,000
- Social Security (Riccardo): $14,400
- Cash Gifts (Maria): $2,475

Note: Maria was not employed in 2024. She started part-time work at Target in October 2024. This triggered an Interim Recertification per HUD 4350.3 §7-12.`,

  // Asset queries
  'assets': `**Total Assets: ${formatCurrency(garciaHouseholdData.totalAssetValue)}**

**Asset Details (HUD-50059 Section 7):**
- **Savings Account:** ${formatCurrency(3500)}
  - Institution: First National Bank
  - Owner: Riccardo Garcia
  - Imputed Annual Income: $12 (passbook rate 0.34%)

The household qualifies for **Under $5,000 Asset Self-Certification** (HUD 4350.3 §5-7.g).

No new assets added compared to 2024 ($3,200 reported).`,

  // Year over year comparison
  'comparison': `**Year-Over-Year Changes (2024 → 2025)**

**Income Change: +$13,200 (+23.2%)**
- Previous: $56,875
- Current: $70,075

**Detailed Changes:**
| Source | 2024 | 2025 | Change |
|--------|------|------|--------|
| Employment (Riccardo) | $40,000 | $42,475 | +$2,475 |
| Social Security | $14,400 | $14,400 | No change |
| Cash Gifts | $2,475 | $3,600 | +$1,125 |
| Part-Time (Maria) | $0 | $9,600 | **NEW** |

**Key Finding:** Maria started part-time work at Target in October 2024, adding $9,600/year.

**Section 8 PBRA Payment Changes:**
| Item | 2024 | 2025 | Change |
|------|------|------|--------|
| TTP | $990 | $1,005 | +$15 |
| HAP | $810 | $795 | -$15 |
| Tenant Rent | $835 | $850 | +$15 |`,

  // TTP / HAP queries
  'ttp hap': `**TTP / HAP Calculation (HUD 4350.3 §5-8)**

**Annual Adjusted Income:** ${formatCurrency(garciaHouseholdData.totalAnnualIncome - 1000)}
**Monthly Adjusted Income:** ${formatCurrency(Math.round((garciaHouseholdData.totalAnnualIncome - 1000) / 12))}

**TTP Components (highest governs):**
| Prong | Amount |
|-------|--------|
| 30% Adjusted Monthly | $1,005 |
| 10% Gross Monthly | $584 |
| Welfare Rent | N/A |
| Minimum Rent | $50 |

**Total Tenant Payment (TTP): $1,005**

**HAP Calculation:**
- Contract Rent: $1,800
- Minus TTP: –$1,005
- **HAP = $795** (amount HUD pays to owner)

**Utility Allowance:** $155
**Tenant Rent:** $850 (TTP − UA)`,

  // EIV queries
  'eiv': `**EIV (Enterprise Income Verification) Status**

**Report Pulled:** Jan 5, 2026
**Reviewed By:** Kellen Maggard
**Overall EIV Status:** Discrepancies Resolved

**EIV Check Results:**
| Source | EIV Amount | Reported | Status |
|--------|-----------|----------|--------|
| Employment (Riccardo) | $42,800 | $42,475 | Resolved — VOE confirmed mid-year raise |
| SSA (Riccardo) | $14,400 | $14,400 | Match |
| Employment (Maria) | $9,600 | $9,600 | Match |

**Signed HUD-9887 / 9887-A:** On file (Jan 8, 2026)

All EIV discrepancies have been resolved. Certification may proceed to TRACS submission.`,

  // TRACS queries
  'tracs': `**TRACS Submission Status**

**Record Type:** MAT30 (Annual Recertification)
**HAP Contract:** OH-0042-0001-7
**Submitted:** Feb 10, 2026
**Status:** TRACS Accepted (Feb 12, 2026)

**Batch Processing Date:** Feb 11, 2026
**Acceptance Date:** Feb 12, 2026
**Error Codes:** None
**Resubmissions:** 0

Certification is fully accepted in TRACS. HAP payment will be processed for the March 1 effective date.`,

  // General household info
  'household': `**Garcia Household — Section 8 PBRA**

**Unit:** ${garciaHouseholdData.unitNumber} at ${garciaHouseholdData.propertyName}
**Address:** ${garciaHouseholdData.address}, ${garciaHouseholdData.city}, ${garciaHouseholdData.state} ${garciaHouseholdData.zip}
**HAP Contract:** OH-0042-0001-7
**Program:** Section 8 Project-Based Rental Assistance

**Members:**
1. **Riccardo Garcia** - Head of Household
   - DOB: 01/15/1990 (Age 35)
   - SSN: XXX-XX-1234

2. **Maria Garcia** - Co-Head (Spouse)
   - DOB: 05/22/1992 (Age 33)
   - SSN: XXX-XX-5678

**Certification:** Annual Recertification (HUD-50059)
**Effective Date:** ${garciaHouseholdData.effectiveDate}`,

  // Rent information
  'rent': `**Section 8 PBRA Rent Details**

**Monthly Charges:**
- Contract Rent: $1,800
- Utility Allowance: ${formatCurrency(garciaHouseholdData.utilityAllowance)}
- **Total Tenant Payment (TTP):** ${formatCurrency(garciaHouseholdData.totalTenantPayment)}
- **Tenant Rent:** ${formatCurrency(garciaHouseholdData.tenantRent)} (TTP − UA)
- **HAP:** $795 (paid by HUD to owner)

**TTP / HAP History:**
| Year | TTP | HAP | Tenant Rent |
|------|-----|-----|-------------|
| 2025 | $1,005 | $795 | $850 |
| 2024 | $990 | $810 | $835 |
| 2023 | $963 | $837 | $815 |
| 2022 | $936 | $864 | $794 |`,
};

// Keywords to match for response selection (Section 8 PBRA)
const keywordMap: Record<string, string[]> = {
  'current income': ['current income', 'income now', 'total income', 'how much income', 'income breakdown', 'what is their income'],
  'last year income': ['last year', 'previous year', '2024 income', 'income last year', 'what was their income'],
  'assets': ['assets', 'savings', 'bank account', 'new assets', 'asset value'],
  'comparison': ['compare', 'comparison', 'vs last year', 'year over year', 'changes', "what's new", 'difference', 'changed'],
  'ttp hap': ['ttp', 'hap', 'total tenant payment', 'housing assistance', 'tenant rent', 'contract rent', 'utility allowance'],
  'eiv': ['eiv', 'enterprise income', 'discrepancy', 'eiv match', 'consent', '9887', 'eiv report'],
  'tracs': ['tracs', 'mat30', 'mat10', 'submission', 'tracs status', 'batch', 'tracs accepted'],
  'household': ['household', 'members', 'who lives', 'family', 'people', 'hap contract'],
  'rent': ['rent', 'payment', 'utility', 'monthly'],
};

/**
 * Generate a mock AI response based on the user's question
 */
export function generateResponse(question: string): string {
  const lowerQuestion = question.toLowerCase();

  // Check each keyword category
  for (const [responseKey, keywords] of Object.entries(keywordMap)) {
    for (const keyword of keywords) {
      if (lowerQuestion.includes(keyword)) {
        return responses[responseKey];
      }
    }
  }

  // Default response if no keywords match
  return `I can help you with the Garcia household Section 8 PBRA certification. Try asking about:

- **Current income** — Total income and breakdown by source
- **Last year’s income** — 2024 income for comparison
- **TTP / HAP** — Total Tenant Payment and Housing Assistance Payment calculation
- **EIV status** — Enterprise Income Verification discrepancies
- **TRACS submission** — MAT30 submission status and history
- **Assets** — Savings accounts and imputed income
- **Year-over-year changes** — What changed from last certification
- **Household composition** — Members, elderly/disability status
- **Rent details** — Contract rent, TTP, tenant rent, HAP

What would you like to know?`;
}

/**
 * Create a new chat message
 */
export function createMessage(role: 'user' | 'assistant', content: string): ChatMessage {
  return {
    id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    role,
    content,
    timestamp: new Date(),
  };
}

/**
 * Simulate typing delay for more realistic AI response
 */
export function getTypingDelay(responseLength: number): number {
  // Base delay + variable based on response length
  return Math.min(500 + responseLength * 2, 2000);
}
