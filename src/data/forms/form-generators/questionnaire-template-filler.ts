// Household Eligibility Questionnaire Template Filler
// Uses pdf-lib to fill the official questionnaire template
// Also supports pdf.co API for more reliable form field filling
// IMPORTANT: This filler only places DATA in blank field areas
// It does NOT draw section headers, labels, or questions (those are in the template)

import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { HouseholdData } from '../form-types';
import {
  loadPdfTemplate,
  savePdfAsBlob,
  getFormFields,
  safeSetTextField,
  safeCheckBox
} from '../pdf-utils';
import { QUESTIONNAIRE_COORDINATES, getCoordinate } from '../field-coordinates';
import {
  fillPdfForm,
  isPdfCoConfigured,
  uploadPdf,
  FieldValue,
  getFormFields as getPdfCoFormFields,
  PdfFormField,
} from '@/services/pdfco';

const TEMPLATE_PATH = '/forms/Household-Eligibilty-Questionnaire-2024.pdf';

// Common field name patterns for form-based PDFs
const FIELD_PATTERNS = {
  propertyName: ['PropertyName', 'Property Name', 'property'],
  unitNumber: ['UnitNumber', 'Unit', 'unit'],
  effectiveDate: ['EffectiveDate', 'Date', 'certDate'],
  certificationType: ['CertType', 'CertificationType', 'Type'],
};

export async function fillQuestionnaireTemplate(data: HouseholdData): Promise<Blob> {
  let pdfDoc: PDFDocument;

  try {
    pdfDoc = await loadPdfTemplate(TEMPLATE_PATH);
  } catch (error) {
    console.warn('Failed to load questionnaire template, generating from scratch:', error);
    const { generateQuestionnaireForm } = await import('./questionnaire-generator');
    return generateQuestionnaireForm(data);
  }

  const form = pdfDoc.getForm();
  const pages = pdfDoc.getPages();
  const firstPage = pages[0];
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Determine YES/NO answers based on household data
  const answers = {
    hasEmploymentIncome: data.incomeSources.some(s => s.type === 'employment'),
    hasSocialSecurity: data.incomeSources.some(s => s.type === 'social-security'),
    hasChildSupport: data.incomeSources.some(s => s.type === 'child-support'),
    hasCashGifts: data.incomeSources.some(s => s.type === 'cash-gifts'),
    hasPension: data.incomeSources.some(s => s.type === 'pension'),
    hasOtherIncome: data.incomeSources.some(s => s.type === 'other'),
    hasAssets: data.assets.length > 0,
    assetsUnder5000: data.totalAssetValue < 5000,
    totalAssets: data.totalAssetValue,
  };

  // Check if this PDF has form fields
  const fieldsFound = getFormFields(pdfDoc);
  const hasFormFields = fieldsFound.length > 0;

  if (hasFormFields) {
    // Strategy A: Fill using form fields
    console.log('Questionnaire template has form fields, using form fill strategy');
    fillFormFields(form, data, answers);
    form.flatten();
  } else {
    // Strategy B: Flat PDF - use coordinate-based text overlay
    console.log('Questionnaire template is flat, using coordinate overlay strategy');
    fillWithCoordinates(firstPage, font, data, answers);
  }

  return savePdfAsBlob(pdfDoc);
}

/**
 * Fill form fields if the PDF has them
 */
function fillFormFields(form: any, data: HouseholdData, answers: any): void {
  // Header fields
  for (const pattern of FIELD_PATTERNS.propertyName) {
    if (safeSetTextField(form, pattern, data.propertyName)) break;
  }
  for (const pattern of FIELD_PATTERNS.unitNumber) {
    if (safeSetTextField(form, pattern, data.unitNumber)) break;
  }
  for (const pattern of FIELD_PATTERNS.effectiveDate) {
    if (safeSetTextField(form, pattern, data.effectiveDate)) break;
  }
  for (const pattern of FIELD_PATTERNS.certificationType) {
    if (safeSetTextField(form, pattern, data.certificationType)) break;
  }

  // Try to find and check YES/NO checkboxes by common patterns
  const checkboxMappings = [
    { answer: answers.hasEmploymentIncome, yesPattern: ['Q1Yes', 'Employment_Yes'], noPattern: ['Q1No', 'Employment_No'] },
    { answer: answers.hasSocialSecurity, yesPattern: ['Q2Yes', 'SS_Yes'], noPattern: ['Q2No', 'SS_No'] },
    { answer: answers.hasChildSupport, yesPattern: ['Q3Yes', 'Child_Yes'], noPattern: ['Q3No', 'Child_No'] },
    { answer: answers.hasCashGifts, yesPattern: ['Q4Yes', 'Gift_Yes'], noPattern: ['Q4No', 'Gift_No'] },
    { answer: answers.hasPension, yesPattern: ['Q5Yes', 'Pension_Yes'], noPattern: ['Q5No', 'Pension_No'] },
    { answer: answers.hasOtherIncome, yesPattern: ['Q6Yes', 'Other_Yes'], noPattern: ['Q6No', 'Other_No'] },
    { answer: answers.hasAssets, yesPattern: ['Q7Yes', 'Assets_Yes'], noPattern: ['Q7No', 'Assets_No'] },
    { answer: answers.assetsUnder5000, yesPattern: ['Q8Yes', 'Under5k_Yes'], noPattern: ['Q8No', 'Under5k_No'] },
  ];

  for (const mapping of checkboxMappings) {
    const patterns = mapping.answer ? mapping.yesPattern : mapping.noPattern;
    for (const pattern of patterns) {
      if (safeCheckBox(form, pattern, true)) break;
    }
  }
}

/**
 * Fill a flat PDF using measured coordinates
 * Only places data in blank field areas - does NOT draw labels, headers, or questions
 */
function fillWithCoordinates(page: any, font: any, data: HouseholdData, answers: any): void {
  const coords = QUESTIONNAIRE_COORDINATES;
  const color = rgb(0, 0, 0);

  // Helper to draw text at a coordinate position
  const drawAt = (fieldName: string, text: string) => {
    const coord = getCoordinate(coords, fieldName);
    if (text && text.trim()) {
      page.drawText(text, {
        x: coord.x,
        y: coord.y,
        size: coord.fontSize || 11,
        font: font,
        color: color,
      });
    }
  };

  // Header info (data only - no labels)
  drawAt('propertyName', data.propertyName);
  drawAt('unitNumber', data.unitNumber);
  drawAt('effectiveDate', data.effectiveDate);
  drawAt('certificationType', data.certificationType);

  // Household members (data rows only - no "HOUSEHOLD MEMBERS" header)
  data.members.forEach((member, index) => {
    if (index >= 4) return; // Max 4 visible rows typically
    const rowNum = index + 1;
    drawAt(`member${rowNum}`, member.name);
    drawAt(`member${rowNum}_role`, member.role);
    drawAt(`member${rowNum}_dob`, member.dateOfBirth);
  });

  // Income questions - just the X marks in the YES or NO boxes
  // Question 1: Employment
  if (answers.hasEmploymentIncome) {
    drawAt('q1_employment_yes', 'X');
  } else {
    drawAt('q1_employment_no', 'X');
  }

  // Question 2: Social Security
  if (answers.hasSocialSecurity) {
    drawAt('q2_socialSecurity_yes', 'X');
  } else {
    drawAt('q2_socialSecurity_no', 'X');
  }

  // Question 3: Child Support
  if (answers.hasChildSupport) {
    drawAt('q3_childSupport_yes', 'X');
  } else {
    drawAt('q3_childSupport_no', 'X');
  }

  // Question 4: Cash Gifts
  if (answers.hasCashGifts) {
    drawAt('q4_cashGifts_yes', 'X');
  } else {
    drawAt('q4_cashGifts_no', 'X');
  }

  // Question 5: Pension
  if (answers.hasPension) {
    drawAt('q5_pension_yes', 'X');
  } else {
    drawAt('q5_pension_no', 'X');
  }

  // Question 6: Other Income
  if (answers.hasOtherIncome) {
    drawAt('q6_otherIncome_yes', 'X');
  } else {
    drawAt('q6_otherIncome_no', 'X');
  }

  // Asset questions
  // Question 7: Has Assets
  if (answers.hasAssets) {
    drawAt('q7_hasAssets_yes', 'X');
  } else {
    drawAt('q7_hasAssets_no', 'X');
  }

  // Question 8: Assets Under $5,000
  if (answers.assetsUnder5000) {
    drawAt('q8_assetsUnder5k_yes', 'X');
  } else {
    drawAt('q8_assetsUnder5k_no', 'X');
  }

  // Question 9: Disposed of assets (default No)
  drawAt('q9_disposed_no', 'X');

  // Total assets value
  drawAt('totalAssets', `$${answers.totalAssets.toLocaleString()}`);
}

// ============================================================
// pdf.co API-based Questionnaire Form Filling
// Uses form field filling for PDFs with actual form fields
// ============================================================

// Field mapping for the Questionnaire PDF (discovered via pdf.co)
const QUESTIONNAIRE_PDFCO_FIELDS = {
  // Property info
  propertyName: 'PROPERTY NAME 1',
  unitNumber: 'PROPERTY NAME 2',
  tenantRent: 'TENANT RENT',
  utilityAllowance: 'UTILITY ALLOWANCE',
  bedroomSize: 'BEDROOM SIZE',

  // Household members (8 rows available)
  members: [
    { name: '1', relationship: '', dob: 'DOBHEAD', ssn: 'Last 4 of SSNHEAD' },
    { name: '2', relationship: 'HEAD2', dob: 'DOB2', ssn: 'Last 4 of SSN2' },
    { name: '3', relationship: 'HEAD3', dob: 'DOB3', ssn: 'Last 4 of SSN3' },
    { name: '4', relationship: 'HEAD4', dob: 'DOB4', ssn: 'Last 4 of SSN4' },
    { name: '5', relationship: 'HEAD5', dob: 'DOB5', ssn: 'Last 4 of SSN5' },
    { name: '6', relationship: 'HEAD6', dob: 'DOB6', ssn: 'Last 4 of SSN6' },
    { name: '7', relationship: 'HEAD7', dob: 'DOB7', ssn: 'Last 4 of SSN7' },
    { name: '8', relationship: 'HEAD8', dob: 'DOB8', ssn: 'Last 4 of SSN8' },
  ],

  // Signature fields
  headOfHousehold: 'Head of Household',
  coHead: 'CoHead andor Other Member Name',
  date1: 'Date',
  date2: 'Date_2',
  date3: 'Date_3',
};

// ============================================================
// Section III Income Question Field Mapping
// Maps income types to PDF form fields (radio buttons + amount text fields)
// Radio buttons: Choice1 = YES, Choice2 = NO
// ============================================================

interface IncomeRowMapping {
  row: number;
  type: string; // Income type from our system or descriptive name
  label: string;
  headGroup: string;    // Radio button group for Head column
  headAmount: string;   // Text field for Head amount
  coHeadGroup: string;  // Radio button group for Co-Head column
  coHeadAmount: string; // Text field for Co-Head amount
}

// Complete mapping for all 24 income rows in Section III
// Field names discovered from PDF analysis (Y-coordinate based positioning)
const INCOME_ROWS: IncomeRowMapping[] = [
  // Row 1: Salary or pay from job
  { row: 1, type: 'employment', label: 'Salary or pay from job', headGroup: 'Group18', headAmount: 'Text4', coHeadGroup: 'Group53', coHeadAmount: 'Text5' },
  // Row 2: Overtime pay
  { row: 2, type: 'overtime', label: 'Overtime pay', headGroup: 'Group19', headAmount: 'Text6', coHeadGroup: 'Group54', coHeadAmount: 'Text7' },
  // Row 3: Bonus pay
  { row: 3, type: 'bonus', label: 'Bonus pay', headGroup: 'Group20', headAmount: 'Text8', coHeadGroup: 'Group55', coHeadAmount: 'Text9' },
  // Row 4: Second job pay
  { row: 4, type: 'second-job', label: 'Second job pay', headGroup: 'Group22', headAmount: 'Text10', coHeadGroup: 'Group56', coHeadAmount: 'Text11' },
  // Row 5: Seasonal pay
  { row: 5, type: 'seasonal', label: 'Seasonal pay', headGroup: 'Group23', headAmount: 'Text12', coHeadGroup: 'Group57', coHeadAmount: 'Text13' },
  // Row 6: Tips
  { row: 6, type: 'tips', label: 'Tips', headGroup: 'Group24', headAmount: 'Text14', coHeadGroup: 'Group58', coHeadAmount: 'Text15' },
  // Row 7: Cash for services
  { row: 7, type: 'cash-services', label: 'Cash for services', headGroup: 'Group25', headAmount: 'Text16', coHeadGroup: 'Group59', coHeadAmount: 'Text17' },
  // Row 8: Self-employment income
  { row: 8, type: 'self-employment', label: 'Self-employment income', headGroup: 'Group26', headAmount: 'Text18', coHeadGroup: 'Group60', coHeadAmount: 'Text19' },
  // Row 9: Periodic gift income
  { row: 9, type: 'cash-gifts', label: 'Periodic gift income', headGroup: 'Group27', headAmount: 'Text20', coHeadGroup: 'Group61', coHeadAmount: 'Text21' },
  // Row 10: Non-cash benefit
  { row: 10, type: 'non-cash', label: 'Non-cash benefit', headGroup: 'Group28', headAmount: 'Text22', coHeadGroup: 'Group62', coHeadAmount: 'Text24' },
  // Row 11: Formal child support
  { row: 11, type: 'child-support', label: 'Formal child support', headGroup: 'Group29', headAmount: 'Text23', coHeadGroup: 'Group63', coHeadAmount: 'Text25' },
  // Row 12: Informal child support
  { row: 12, type: 'informal-child-support', label: 'Informal child support', headGroup: 'Group30', headAmount: 'Text26', coHeadGroup: 'Group64', coHeadAmount: 'Text27' },
  // Row 13: Alimony/spousal support
  { row: 13, type: 'alimony', label: 'Alimony/spousal support', headGroup: 'Group31', headAmount: 'Text28', coHeadGroup: 'Group65', coHeadAmount: 'Text29' },
  // Row 14: Public assistance (TANF/PA)
  { row: 14, type: 'public-assistance', label: 'Public assistance (TANF)', headGroup: 'Group32', headAmount: 'Text32', coHeadGroup: 'Group66', coHeadAmount: 'Text33' },
  // Row 15: Unemployment benefits
  { row: 15, type: 'unemployment', label: 'Unemployment benefits', headGroup: 'Group33', headAmount: 'Text34', coHeadGroup: 'Group67', coHeadAmount: 'Text36' },
  // Row 16: Workers compensation
  { row: 16, type: 'workers-comp', label: 'Workers compensation', headGroup: 'Group34', headAmount: 'Text37', coHeadGroup: 'Group68', coHeadAmount: 'Text38' },
  // Row 17: Social Security
  { row: 17, type: 'social-security', label: 'Social Security', headGroup: 'Group35', headAmount: 'Text30', coHeadGroup: 'Group69', coHeadAmount: 'Text31' },
  // Row 18: SSI (Supplemental Security Income)
  { row: 18, type: 'ssi', label: 'SSI', headGroup: 'Group36', headAmount: 'Text39', coHeadGroup: 'Group70', coHeadAmount: 'Text40' },
  // Row 19: Disability income
  { row: 19, type: 'disability', label: 'Disability income', headGroup: 'Group37', headAmount: 'Text41', coHeadGroup: 'Group71', coHeadAmount: 'Text42' },
  // Row 20: Pension/retirement income
  { row: 20, type: 'pension', label: 'Pension/retirement', headGroup: 'Group38', headAmount: 'Text43', coHeadGroup: 'Group72', coHeadAmount: 'Text44' },
  // Row 21: Annuity income
  { row: 21, type: 'annuity', label: 'Annuity income', headGroup: 'Group39', headAmount: 'Text45', coHeadGroup: 'Group73', coHeadAmount: 'Text46' },
  // Row 22: VA benefits
  { row: 22, type: 'va-benefits', label: 'VA benefits', headGroup: 'Group40', headAmount: 'Text47', coHeadGroup: 'Group74', coHeadAmount: 'Text48' },
  // Row 23: Military pay
  { row: 23, type: 'military', label: 'Military pay', headGroup: 'Group41', headAmount: 'Text49', coHeadGroup: 'Group75', coHeadAmount: 'Text50' },
  // Row 24: Other income
  { row: 24, type: 'other', label: 'Other income', headGroup: 'Group42', headAmount: 'Text51', coHeadGroup: 'Group76', coHeadAmount: 'Text52' },
];

/**
 * Fill Questionnaire using pdf.co API with form field filling
 * This is more reliable than local pdf-lib for complex forms
 */
export async function fillQuestionnaireTemplateWithPdfCo(data: HouseholdData): Promise<Blob> {
  if (!isPdfCoConfigured()) {
    console.warn('pdf.co not configured, falling back to local pdf-lib');
    return fillQuestionnaireTemplate(data);
  }

  console.log('Filling Questionnaire using pdf.co API (form fields)...');

  try {
    // Load and upload the local PDF template
    console.log('Loading local PDF template...');
    const templateResponse = await fetch(TEMPLATE_PATH);
    if (!templateResponse.ok) {
      throw new Error(`Failed to load template: ${templateResponse.statusText}`);
    }
    const templateBlob = await templateResponse.blob();

    console.log('Uploading template to pdf.co...');
    const pdfCoUrl = await uploadPdf(templateBlob);

    // Build field values from household data
    const fields = mapQuestionnaireDataToFields(data);

    // Log radio button fields for debugging
    const radioFields = fields.filter(f => f.fieldName.startsWith('Group'));
    console.log('📋 Radio button fields being sent to pdf.co:');
    radioFields.slice(0, 10).forEach(f => {
      console.log(`  ${f.fieldName}: text="${f.text}" radioValue="${f.radioValue || 'N/A'}"`);
    });
    console.log(`  ... and ${radioFields.length - 10} more radio fields`);

    // Fill the form
    const filledPdf = await fillPdfForm(pdfCoUrl, fields);
    console.log('Questionnaire filled successfully via pdf.co');
    return filledPdf;
  } catch (error) {
    console.error('pdf.co fill failed, falling back to local pdf-lib:', error);
    return fillQuestionnaireTemplate(data);
  }
}

/**
 * Map HouseholdData to pdf.co field values for Questionnaire
 */
function mapQuestionnaireDataToFields(data: HouseholdData): FieldValue[] {
  const fields: FieldValue[] = [];
  const mapping = QUESTIONNAIRE_PDFCO_FIELDS;

  // Helper to add a text field
  const addField = (fieldName: string, value: string | undefined) => {
    if (fieldName && value) {
      fields.push({ fieldName, text: value });
    }
  };

  // Helper to add a radio button field
  // pdf.co radio buttons: set text to the option's export value
  // Try "Yes"/"No" first (most common), then can try "Choice1"/"Choice2" if needed
  const addRadio = (groupName: string, isYes: boolean) => {
    // For pdf.co, radio buttons are set by providing the export value as text
    // Try "Yes"/"No" format first - this is common in many PDF forms
    const value = isYes ? 'Yes' : 'No';
    fields.push({
      fieldName: groupName,
      radioValue: value,
    });
  };

  // Property info
  addField(mapping.propertyName, data.propertyName);
  addField(mapping.unitNumber, data.unitNumber);
  addField(mapping.tenantRent, `$${data.tenantRent.toFixed(2)}`);
  addField(mapping.utilityAllowance, `$${data.utilityAllowance.toFixed(2)}`);
  addField(mapping.bedroomSize, '2BR'); // Default, could be added to HouseholdData

  // Household members
  data.members.forEach((member, index) => {
    if (index >= mapping.members.length) return;

    const memberFields = mapping.members[index];
    addField(memberFields.name, member.name);
    if (memberFields.relationship && index > 0) {
      // First member is Head, rest have relationship field
      addField(memberFields.relationship, member.role === 'Co-Head' ? 'Co-Head' : member.relationship || member.role);
    }
    addField(memberFields.dob, member.dateOfBirth);
    addField(memberFields.ssn, member.ssnLast4);
  });

  // Signature fields
  const head = data.members.find(m => m.role === 'Head');
  const coHead = data.members.find(m => m.role === 'Co-Head');

  if (head) {
    addField(mapping.headOfHousehold, head.name);
  }
  if (coHead) {
    addField(mapping.coHead, coHead.name);
  }

  // Dates
  addField(mapping.date1, data.effectiveDate);
  addField(mapping.date2, data.effectiveDate);

  // ============================================================
  // Section III: Income Questions (24 rows)
  // Fill YES/NO radio buttons and amounts for Head and Co-Head
  // ============================================================

  INCOME_ROWS.forEach(row => {
    // Check if Head has this income type
    const headIncome = head
      ? data.incomeSources.find(s => s.memberId === head.id && s.type === row.type)
      : undefined;

    // Check if Co-Head has this income type
    const coHeadIncome = coHead
      ? data.incomeSources.find(s => s.memberId === coHead.id && s.type === row.type)
      : undefined;

    // Set Head column YES/NO radio button
    addRadio(row.headGroup, !!headIncome);

    // Fill Head amount if they have this income
    if (headIncome) {
      addField(row.headAmount, `$${headIncome.annualAmount.toLocaleString()}`);
    }

    // Set Co-Head column YES/NO radio button
    addRadio(row.coHeadGroup, !!coHeadIncome);

    // Fill Co-Head amount if they have this income
    if (coHeadIncome) {
      addField(row.coHeadAmount, `$${coHeadIncome.annualAmount.toLocaleString()}`);
    }
  });

  console.log(`Mapped ${fields.length} fields for Questionnaire via pdf.co (including ${INCOME_ROWS.length * 2} income radio buttons)`);
  return fields;
}

// ============================================================
// Field Discovery - Debug utility to discover PDF field structure
// Run from browser console:
//   import { discoverQuestionnaireFields } from './src/data/forms/form-generators';
//   discoverQuestionnaireFields().then(console.log);
// Or access via: window.__discoverQuestionnaireFields?.()
// ============================================================

// Expose discovery function globally for easy console access
if (typeof window !== 'undefined') {
  (window as any).__discoverQuestionnaireFields = () => {
    console.log('🔍 Starting Questionnaire PDF field discovery...');
    return discoverQuestionnaireFields();
  };
}

/**
 * Discover all form fields in the Questionnaire PDF
 * Use this to debug field names, types, and radio button options
 */
export async function discoverQuestionnaireFields(): Promise<{
  success: boolean;
  fields: PdfFormField[];
  radioGroups: Record<string, PdfFormField>;
  textFields: PdfFormField[];
  error?: string;
}> {
  if (!isPdfCoConfigured()) {
    return {
      success: false,
      fields: [],
      radioGroups: {},
      textFields: [],
      error: 'pdf.co API key not configured',
    };
  }

  try {
    // Load and upload the local PDF template
    const templateResponse = await fetch(TEMPLATE_PATH);
    if (!templateResponse.ok) {
      throw new Error(`Failed to load template: ${templateResponse.statusText}`);
    }
    const templateBlob = await templateResponse.blob();
    const pdfCoUrl = await uploadPdf(templateBlob);

    // Get all form fields
    const fields = await getPdfCoFormFields(pdfCoUrl);

    // Separate radio groups from text fields
    const radioGroups: Record<string, PdfFormField> = {};
    const textFields: PdfFormField[] = [];

    fields.forEach(f => {
      if (f.Type === 'RadioButton' || f.FieldName.startsWith('Group')) {
        radioGroups[f.FieldName] = f;
      } else {
        textFields.push(f);
      }
    });

    // Log summary
    console.log('\n📋 QUESTIONNAIRE PDF FIELD DISCOVERY');
    console.log(`Total fields: ${fields.length}`);
    console.log(`Radio groups: ${Object.keys(radioGroups).length}`);
    console.log(`Text/other fields: ${textFields.length}`);

    // Log radio groups (sorted by name)
    console.log('\n🔘 RADIO BUTTON GROUPS:');
    Object.keys(radioGroups)
      .sort((a, b) => {
        const numA = parseInt(a.replace('Group', '')) || 0;
        const numB = parseInt(b.replace('Group', '')) || 0;
        return numA - numB;
      })
      .forEach(name => {
        const f = radioGroups[name];
        const options = f.Options ? f.Options.join(', ') : 'N/A';
        const exports = f.ExportValues ? f.ExportValues.join(', ') : 'N/A';
        console.log(`  ${name}: Type=${f.Type}, Value="${f.Value || ''}", Options=[${options}], ExportValues=[${exports}], Y=${f.Top.toFixed(0)}`);
      });

    // Log text fields near income section (Y between 400-700)
    console.log('\n📝 TEXT FIELDS (Income section Y=400-700):');
    textFields
      .filter(f => f.Top >= 400 && f.Top <= 700)
      .sort((a, b) => b.Top - a.Top)
      .forEach(f => {
        console.log(`  ${f.FieldName}: Type=${f.Type}, Y=${f.Top.toFixed(0)}, X=${f.Left.toFixed(0)}`);
      });

    return {
      success: true,
      fields,
      radioGroups,
      textFields,
    };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    console.error('Field discovery failed:', errorMsg);
    return {
      success: false,
      fields: [],
      radioGroups: {},
      textFields: [],
      error: errorMsg,
    };
  }
}
