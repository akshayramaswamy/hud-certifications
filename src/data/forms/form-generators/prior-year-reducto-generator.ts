// Prior Year Reducto Form Generators
// Uses Reducto AI to fill TIC and Questionnaire forms for historical recertifications

import { PriorRecertificationData } from '../prior-years-data';
import { HouseholdData } from '../form-types';
import { isReductoConfigured, uploadDocument, editDocument } from '@/services/reducto';
import { generateTICInstructions, generateQuestionnaireInstructions } from '../reducto-generators';

const TIC_TEMPLATE_PATH = '/forms/Tenant-Income-Certification-rev-9-2024 (1) (1).pdf';
const QUESTIONNAIRE_TEMPLATE_PATH = '/forms/Household-Eligibilty-Questionnaire-2024.pdf';

/**
 * Generate signed instructions for a prior year TIC
 * Adds signature information for approved historical certifications
 */
function generateSignedTICInstructions(recert: PriorRecertificationData): string {
  const baseInstructions = generateTICInstructions(recert.householdData);

  // Add signature section for approved forms
  if (recert.status === 'Approved') {
    const signatureInstructions = `

## Signatures Section
This is a SIGNED and APPROVED certification. Add the following signatures:

### Tenant Signatures
- Head of Household Signature: "${recert.signedBy[0] || 'Riccardo Garcia'}" (written in italic/script style)
- Head of Household Signature Date: ${recert.signatureDate}
${recert.signedBy.length > 1 ? `- Spouse/Co-Head Signature: "${recert.signedBy[1]}" (written in italic/script style)
- Spouse/Co-Head Signature Date: ${recert.signatureDate}` : ''}

### Owner/Agent Signature
- Owner/Agent Signature: "J. Smith, Compliance Manager" (written in italic/script style)
- Owner/Agent Date: ${recert.signatureDate}

### Approval Status
- Add an "APPROVED" stamp or indicator in green color
- Include the approval date: ${recert.signatureDate}
`;
    return baseInstructions + signatureInstructions;
  }

  return baseInstructions;
}

/**
 * Generate signed instructions for a prior year Questionnaire
 * Adds signature information for approved historical certifications
 */
function generateSignedQuestionnaireInstructions(recert: PriorRecertificationData): string {
  const baseInstructions = generateQuestionnaireInstructions(recert.householdData);

  // Add signature section for approved forms
  if (recert.status === 'Approved') {
    const signatureInstructions = `

## Signatures Section
This is a SIGNED and APPROVED questionnaire. Add the following signatures:

### Household Member Signatures
- Head of Household Signature: "${recert.signedBy[0] || 'Riccardo Garcia'}" (written in italic/script style)
- Signature Date: ${recert.signatureDate}
${recert.signedBy.length > 1 ? `- Co-Head/Other Adult Signature: "${recert.signedBy[1]}" (written in italic/script style)
- Co-Head Signature Date: ${recert.signatureDate}` : ''}

### Certification Statement
I/We certify that all information provided on this questionnaire is true and accurate to the best of my/our knowledge.
`;
    return baseInstructions + signatureInstructions;
  }

  return baseInstructions;
}

/**
 * Generate a TIC form for a prior year recertification using Reducto
 * Falls back to pdf-lib generator if Reducto is not configured
 */
export async function generatePriorYearTICReducto(recert: PriorRecertificationData): Promise<Blob> {
  if (!isReductoConfigured()) {
    console.log('Reducto not configured, falling back to pdf-lib generator');
    const { generateSignedPriorYearTIC } = await import('./prior-year-generator');
    return generateSignedPriorYearTIC(recert);
  }

  console.log(`Generating prior year TIC for ${recert.year} via Reducto...`);

  try {
    // Load the TIC template
    const templateResponse = await fetch(TIC_TEMPLATE_PATH);
    if (!templateResponse.ok) {
      throw new Error(`Failed to load TIC template: ${templateResponse.statusText}`);
    }
    const templateBlob = await templateResponse.blob();

    // Upload to Reducto
    const reductoUrl = await uploadDocument(templateBlob);
    console.log(`TIC template uploaded to Reducto: ${reductoUrl}`);

    // Generate instructions with signature info
    const instructions = generateSignedTICInstructions(recert);
    console.log(`Generated TIC instructions for ${recert.year} (${instructions.length} chars)`);

    // Edit document via Reducto
    const filledPdf = await editDocument(reductoUrl, instructions);
    console.log(`Prior year TIC ${recert.year} filled successfully via Reducto`);

    return filledPdf;
  } catch (error) {
    console.error(`Reducto TIC generation failed for ${recert.year}, falling back to pdf-lib:`, error);
    const { generateSignedPriorYearTIC } = await import('./prior-year-generator');
    return generateSignedPriorYearTIC(recert);
  }
}

/**
 * Generate a Questionnaire form for a prior year recertification using Reducto
 * Falls back to a generated questionnaire if Reducto is not configured
 */
export async function generatePriorYearQuestionnaireReducto(recert: PriorRecertificationData): Promise<Blob> {
  if (!isReductoConfigured()) {
    console.log('Reducto not configured, falling back to pdf-lib generator');
    return generatePriorYearQuestionnaireFallback(recert);
  }

  console.log(`Generating prior year Questionnaire for ${recert.year} via Reducto...`);

  try {
    // Load the Questionnaire template
    const templateResponse = await fetch(QUESTIONNAIRE_TEMPLATE_PATH);
    if (!templateResponse.ok) {
      throw new Error(`Failed to load Questionnaire template: ${templateResponse.statusText}`);
    }
    const templateBlob = await templateResponse.blob();

    // Upload to Reducto
    const reductoUrl = await uploadDocument(templateBlob);
    console.log(`Questionnaire template uploaded to Reducto: ${reductoUrl}`);

    // Generate instructions with signature info
    const instructions = generateSignedQuestionnaireInstructions(recert);
    console.log(`Generated Questionnaire instructions for ${recert.year} (${instructions.length} chars)`);

    // Edit document via Reducto
    const filledPdf = await editDocument(reductoUrl, instructions);
    console.log(`Prior year Questionnaire ${recert.year} filled successfully via Reducto`);

    return filledPdf;
  } catch (error) {
    console.error(`Reducto Questionnaire generation failed for ${recert.year}, falling back:`, error);
    return generatePriorYearQuestionnaireFallback(recert);
  }
}

/**
 * Fallback: Generate a simple questionnaire using pdf-lib
 * Used when Reducto is not configured or fails
 */
async function generatePriorYearQuestionnaireFallback(recert: PriorRecertificationData): Promise<Blob> {
  const { PDFDocument, rgb, StandardFonts } = await import('pdf-lib');

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]); // Letter size
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const italicFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const { width, height } = page.getSize();
  const margin = 50;
  const data = recert.householdData;

  // Title
  page.drawText('HOUSEHOLD ELIGIBILITY QUESTIONNAIRE', {
    x: width / 2 - 140,
    y: height - 40,
    size: 14,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  // Certification info
  page.drawText(`Effective Date: ${recert.effectiveDate}`, {
    x: margin,
    y: height - 70,
    size: 11,
    font: font,
    color: rgb(0, 0, 0),
  });

  page.drawText(`Property: ${data.propertyName}  |  Unit: ${data.unitNumber}`, {
    x: margin,
    y: height - 90,
    size: 11,
    font: font,
    color: rgb(0, 0, 0),
  });

  // Status badge
  if (recert.status === 'Approved') {
    page.drawText('SIGNED & APPROVED', {
      x: width - margin - 120,
      y: height - 40,
      size: 9,
      font: boldFont,
      color: rgb(0, 0.5, 0),
    });
  }

  // Household Members section
  let yPos = height - 130;
  page.drawText('HOUSEHOLD MEMBERS', {
    x: margin,
    y: yPos,
    size: 12,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  yPos -= 25;
  data.members.forEach((member, index) => {
    page.drawText(`${index + 1}. ${member.name} (${member.role})  DOB: ${member.dateOfBirth}`, {
      x: margin + 10,
      y: yPos,
      size: 11,
      font: font,
      color: rgb(0, 0, 0),
    });
    yPos -= 20;
  });

  // Income Sources section
  yPos -= 20;
  page.drawText('INCOME SOURCES', {
    x: margin,
    y: yPos,
    size: 12,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  yPos -= 25;
  const incomeTypes = [
    { type: 'employment', label: 'Employment Income' },
    { type: 'social-security', label: 'Social Security' },
    { type: 'cash-gifts', label: 'Regular Cash Gifts' },
    { type: 'child-support', label: 'Child Support' },
    { type: 'pension', label: 'Pension/Retirement' },
  ];

  incomeTypes.forEach(({ type, label }) => {
    const hasIncome = data.incomeSources.some(s => s.type === type);
    const checkmark = hasIncome ? '[X]' : '[ ]';
    page.drawText(`${checkmark} ${label}`, {
      x: margin + 10,
      y: yPos,
      size: 11,
      font: font,
      color: rgb(0, 0, 0),
    });
    yPos -= 18;
  });

  // Assets section
  yPos -= 20;
  page.drawText('ASSETS', {
    x: margin,
    y: yPos,
    size: 12,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  yPos -= 25;
  const assetsUnder5k = data.totalAssetValue < 5000;
  page.drawText(`Total Assets: $${data.totalAssetValue.toLocaleString()}`, {
    x: margin + 10,
    y: yPos,
    size: 11,
    font: font,
    color: rgb(0, 0, 0),
  });

  yPos -= 20;
  page.drawText(`${assetsUnder5k ? '[X]' : '[ ]'} Assets under $5,000 (Self-Certified)`, {
    x: margin + 10,
    y: yPos,
    size: 11,
    font: font,
    color: rgb(0, 0, 0),
  });

  // Total Income
  yPos -= 40;
  page.drawText(`TOTAL ANNUAL INCOME: $${data.totalAnnualIncome.toLocaleString()}`, {
    x: margin,
    y: yPos,
    size: 12,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  // Signatures
  yPos -= 60;
  page.drawText('SIGNATURES', {
    x: margin,
    y: yPos,
    size: 12,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  yPos -= 30;
  page.drawText(recert.signedBy[0] || 'Riccardo Garcia', {
    x: margin + 10,
    y: yPos,
    size: 12,
    font: italicFont,
    color: rgb(0, 0, 0.6),
  });
  page.drawText(`  Date: ${recert.signatureDate}`, {
    x: margin + 150,
    y: yPos,
    size: 11,
    font: font,
    color: rgb(0, 0, 0),
  });

  if (recert.signedBy.length > 1) {
    yPos -= 25;
    page.drawText(recert.signedBy[1], {
      x: margin + 10,
      y: yPos,
      size: 12,
      font: italicFont,
      color: rgb(0, 0, 0.6),
    });
    page.drawText(`  Date: ${recert.signatureDate}`, {
      x: margin + 150,
      y: yPos,
      size: 11,
      font: font,
      color: rgb(0, 0, 0),
    });
  }

  // Footer
  page.drawText(`Questionnaire - ${recert.year}`, {
    x: margin,
    y: 30,
    size: 9,
    font: font,
    color: rgb(0.5, 0.5, 0.5),
  });

  page.drawText(`Cert ID: ${data.certificationId}`, {
    x: width - margin - 100,
    y: 30,
    size: 9,
    font: font,
    color: rgb(0.5, 0.5, 0.5),
  });

  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes], { type: 'application/pdf' });
}
