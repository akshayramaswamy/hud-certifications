// pdf.co Field Discovery Utility
// Discovers and maps PDF form fields using pdf.co API

import {
  getFormFields,
  isPdfCoConfigured,
  PdfFormField,
  TIC_TEMPLATE_URL,
} from '@/services/pdfco';

export interface DiscoveredField {
  name: string;
  type: string;
  page: number;
  position: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
  suggestedCategory: string;
  suggestedPurpose: string;
}

export interface FieldDiscoveryResult {
  success: boolean;
  error?: string;
  totalFields: number;
  fields: DiscoveredField[];
  byCategory: Record<string, DiscoveredField[]>;
  mappingTemplate: string;
}

/**
 * Categorize a field based on its name and position
 */
function categorizeField(field: PdfFormField): { category: string; purpose: string } {
  const name = field.FieldName.toLowerCase();

  // Check for member/household fields
  if (
    name.includes('member') ||
    name.includes('name') ||
    name.includes('relation') ||
    name.includes('dob') ||
    name.includes('birth') ||
    name.includes('ssn') ||
    name.includes('student')
  ) {
    // Try to extract row number
    const rowMatch = name.match(/(\d+)/);
    const row = rowMatch ? rowMatch[1] : '?';
    if (name.includes('name')) return { category: 'members', purpose: `member${row}_name` };
    if (name.includes('relation')) return { category: 'members', purpose: `member${row}_relationship` };
    if (name.includes('dob') || name.includes('birth')) return { category: 'members', purpose: `member${row}_dob` };
    if (name.includes('ssn')) return { category: 'members', purpose: `member${row}_ssn` };
    if (name.includes('student')) return { category: 'members', purpose: `member${row}_ftStudent` };
    return { category: 'members', purpose: `member${row}_unknown` };
  }

  // Income fields
  if (
    name.includes('income') ||
    name.includes('employ') ||
    name.includes('wage') ||
    name.includes('salary') ||
    name.includes('ss') ||
    name.includes('pension') ||
    name.includes('benefit')
  ) {
    if (name.includes('total')) return { category: 'income', purpose: 'totalIncome' };
    if (name.includes('employ') || name.includes('wage')) return { category: 'income', purpose: 'employment' };
    if (name.includes('ss') || name.includes('pension')) return { category: 'income', purpose: 'socialSecurity' };
    return { category: 'income', purpose: 'other' };
  }

  // Asset fields
  if (
    name.includes('asset') ||
    name.includes('bank') ||
    name.includes('saving') ||
    name.includes('impute')
  ) {
    if (name.includes('total')) return { category: 'assets', purpose: 'totalAssets' };
    if (name.includes('impute')) return { category: 'assets', purpose: 'imputedIncome' };
    return { category: 'assets', purpose: 'unknown' };
  }

  // Rent fields
  if (
    name.includes('rent') ||
    name.includes('utility') ||
    name.includes('allowance') ||
    name.includes('payment')
  ) {
    if (name.includes('tenant') && name.includes('rent')) return { category: 'rent', purpose: 'tenantRent' };
    if (name.includes('utility') || name.includes('allowance')) return { category: 'rent', purpose: 'utilityAllowance' };
    if (name.includes('total') || name.includes('payment')) return { category: 'rent', purpose: 'totalTenantPayment' };
    return { category: 'rent', purpose: 'unknown' };
  }

  // Header/property fields
  if (
    name.includes('property') ||
    name.includes('unit') ||
    name.includes('address') ||
    name.includes('city') ||
    name.includes('state') ||
    name.includes('zip') ||
    name.includes('date') ||
    name.includes('county') ||
    name.includes('bin')
  ) {
    if (name.includes('property')) return { category: 'header', purpose: 'propertyName' };
    if (name.includes('unit')) return { category: 'header', purpose: 'unitNumber' };
    if (name.includes('address')) return { category: 'header', purpose: 'address' };
    if (name.includes('city')) return { category: 'header', purpose: 'city' };
    if (name.includes('state')) return { category: 'header', purpose: 'state' };
    if (name.includes('zip')) return { category: 'header', purpose: 'zip' };
    if (name.includes('county')) return { category: 'header', purpose: 'county' };
    if (name.includes('bin')) return { category: 'header', purpose: 'binNumber' };
    if (name.includes('date')) return { category: 'header', purpose: 'effectiveDate' };
    return { category: 'header', purpose: 'unknown' };
  }

  // Checkbox fields
  if (field.Type === 'CheckBox' || name.includes('check') || name.includes('initial') || name.includes('recert')) {
    if (name.includes('initial')) return { category: 'checkboxes', purpose: 'checkInitial' };
    if (name.includes('recert') || name.includes('annual')) return { category: 'checkboxes', purpose: 'checkRecert' };
    if (name.includes('other')) return { category: 'checkboxes', purpose: 'checkOther' };
    return { category: 'checkboxes', purpose: 'unknown' };
  }

  return { category: 'other', purpose: 'unknown' };
}

/**
 * Generate TypeScript mapping code from discovered fields
 */
function generateMappingTemplate(fields: DiscoveredField[]): string {
  // Sort fields by page, then top (descending for PDF coords), then left
  const sorted = [...fields].sort((a, b) => {
    if (a.page !== b.page) return a.page - b.page;
    // Higher top value = higher on page in PDF coords
    if (Math.abs(a.position.top - b.position.top) > 10) return b.position.top - a.position.top;
    return a.position.left - b.position.left;
  });

  let code = `// TIC Field Mapping - Discovered via pdf.co API
// Generated: ${new Date().toISOString()}
// Template URL: ${TIC_TEMPLATE_URL}

// All discovered fields (${fields.length} total)
export const TIC_PDFCO_ALL_FIELDS = {
`;

  sorted.forEach((field, i) => {
    code += `  // ${i + 1}. [${field.suggestedCategory}] page ${field.page}, top=${field.position.top.toFixed(0)}, left=${field.position.left.toFixed(0)}
  '${field.name}': '${field.name}',
`;
  });

  code += `} as const;

// Semantic field mapping - Update these after reviewing the fields above
export const TIC_PDFCO_FIELDS = {
  // Header fields
  effectiveDate: '', // TODO: Find effective date field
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

  // Member rows (6 rows max)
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
`;

  return code;
}

/**
 * Discover all form fields from the TIC PDF template using pdf.co
 */
export async function discoverTICFields(): Promise<FieldDiscoveryResult> {
  if (!isPdfCoConfigured()) {
    return {
      success: false,
      error: 'VITE_PDFCO_API_KEY not configured. Add your pdf.co API key to .env file.',
      totalFields: 0,
      fields: [],
      byCategory: {},
      mappingTemplate: '',
    };
  }

  try {
    console.log('\n🔍 pdf.co Field Discovery: Starting...');
    console.log(`Template URL: ${TIC_TEMPLATE_URL}`);

    const pdfCoFields = await getFormFields(TIC_TEMPLATE_URL);

    if (pdfCoFields.length === 0) {
      return {
        success: false,
        error: 'No form fields found in PDF. The template may be a flat PDF without fillable fields.',
        totalFields: 0,
        fields: [],
        byCategory: {},
        mappingTemplate: '',
      };
    }

    // Convert and categorize fields
    const fields: DiscoveredField[] = pdfCoFields.map(f => {
      const { category, purpose } = categorizeField(f);
      return {
        name: f.FieldName,
        type: f.Type,
        page: f.PageIndex,
        position: {
          left: f.Left,
          top: f.Top,
          width: f.Width,
          height: f.Height,
        },
        suggestedCategory: category,
        suggestedPurpose: purpose,
      };
    });

    // Group by category
    const byCategory: Record<string, DiscoveredField[]> = {};
    fields.forEach(f => {
      if (!byCategory[f.suggestedCategory]) {
        byCategory[f.suggestedCategory] = [];
      }
      byCategory[f.suggestedCategory].push(f);
    });

    // Sort each category by position
    Object.values(byCategory).forEach(categoryFields => {
      categoryFields.sort((a, b) => {
        if (a.page !== b.page) return a.page - b.page;
        if (Math.abs(a.position.top - b.position.top) > 10) return b.position.top - a.position.top;
        return a.position.left - b.position.left;
      });
    });

    // Generate mapping template
    const mappingTemplate = generateMappingTemplate(fields);

    // Log results
    console.log(`\n✅ Found ${fields.length} form fields!\n`);
    console.log('📊 Fields by category:');
    Object.entries(byCategory).forEach(([category, categoryFields]) => {
      console.log(`  ${category}: ${categoryFields.length} fields`);
    });

    console.log('\n📋 All fields (sorted by position):');
    const sortedFields = [...fields].sort((a, b) => {
      if (a.page !== b.page) return a.page - b.page;
      if (Math.abs(a.position.top - b.position.top) > 10) return b.position.top - a.position.top;
      return a.position.left - b.position.left;
    });
    sortedFields.forEach((f, i) => {
      console.log(
        `  ${i + 1}. "${f.name}" [${f.type}] ` +
        `page ${f.page}, top=${f.position.top.toFixed(0)}, left=${f.position.left.toFixed(0)} ` +
        `→ ${f.suggestedCategory}/${f.suggestedPurpose}`
      );
    });

    console.log('\n📝 Mapping Template:\n');
    console.log(mappingTemplate);

    return {
      success: true,
      totalFields: fields.length,
      fields,
      byCategory,
      mappingTemplate,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('❌ Field discovery failed:', errorMessage);
    return {
      success: false,
      error: errorMessage,
      totalFields: 0,
      fields: [],
      byCategory: {},
      mappingTemplate: '',
    };
  }
}

/**
 * Discover fields and copy mapping template to clipboard
 */
export async function discoverAndCopyMapping(): Promise<void> {
  const result = await discoverTICFields();

  if (!result.success) {
    console.error('❌ Discovery failed:', result.error);
    return;
  }

  try {
    await navigator.clipboard.writeText(result.mappingTemplate);
    console.log('\n✅ Mapping template copied to clipboard!');
    console.log('Paste it into src/data/forms/tic-field-mapping.ts');
  } catch {
    console.log('\n⚠️ Could not copy to clipboard - copy manually from above');
  }
}
