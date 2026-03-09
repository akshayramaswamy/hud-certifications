// Cash Gift Affidavit Template Filler
// Uses pdf-lib to fill the official gift income verification template
// IMPORTANT: This filler only places DATA in blank field areas
// It does NOT draw section headers, labels, or boxes (those are in the template)

import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { HouseholdData } from '../form-types';
import {
  loadPdfTemplate,
  savePdfAsBlob,
  formatCurrency,
  getFormFields,
  safeSetTextField
} from '../pdf-utils';
import { GIFT_COORDINATES, getCoordinate } from '../field-coordinates';

const TEMPLATE_PATH = '/forms/Gift-Income-Verification-2024.pdf';

// Common field name patterns to try for form-based PDFs
const FIELD_PATTERNS = {
  donorName: ['DonorName', 'Donor Name', 'donor_name', 'GiverName'],
  donorRelationship: ['DonorRelationship', 'Relationship', 'relation'],
  donorAddress: ['DonorAddress', 'Donor Address'],
  recipientName: ['RecipientName', 'Recipient Name', 'recipient'],
  recipientAddress: ['RecipientAddress', 'Recipient Address'],
  giftAmount: ['GiftAmount', 'Amount', 'MonthlyAmount'],
  giftFrequency: ['GiftFrequency', 'Frequency'],
  propertyName: ['PropertyName', 'Property'],
  unitNumber: ['UnitNumber', 'Unit'],
};

export async function fillGiftAffidavitTemplate(data: HouseholdData): Promise<Blob> {
  let pdfDoc: PDFDocument;

  try {
    pdfDoc = await loadPdfTemplate(TEMPLATE_PATH);
  } catch (error) {
    console.warn('Failed to load gift affidavit template, generating from scratch:', error);
    const { generateGiftAffidavitForm } = await import('./gift-affidavit-generator');
    return generateGiftAffidavitForm(data);
  }

  const pages = pdfDoc.getPages();
  const firstPage = pages[0];
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const form = pdfDoc.getForm();

  // Find the cash gift income source
  const giftIncome = data.incomeSources.find(s => s.type === 'cash-gifts');
  if (!giftIncome) {
    // No cash gifts, return the blank template
    return savePdfAsBlob(pdfDoc);
  }

  // Find the recipient member
  const recipient = data.members.find(m => m.id === giftIncome.memberId);

  // Check if this PDF has form fields
  const fieldsFound = getFormFields(pdfDoc);
  const hasFormFields = fieldsFound.length > 0;

  if (hasFormFields) {
    // Strategy A: Fill using form fields
    console.log('Gift template has form fields, using form fill strategy');
    fillFormFields(form, data, giftIncome, recipient);
    form.flatten();
  } else {
    // Strategy B: Flat PDF - use coordinate-based text overlay
    console.log('Gift template is flat, using coordinate overlay strategy');
    fillWithCoordinates(firstPage, font, data, giftIncome, recipient);
  }

  return savePdfAsBlob(pdfDoc);
}

/**
 * Fill form fields if the PDF has them
 */
function fillFormFields(form: any, data: HouseholdData, giftIncome: any, recipient: any): void {
  // Property info
  for (const pattern of FIELD_PATTERNS.propertyName) {
    if (safeSetTextField(form, pattern, data.propertyName)) break;
  }
  for (const pattern of FIELD_PATTERNS.unitNumber) {
    if (safeSetTextField(form, pattern, data.unitNumber)) break;
  }

  // Donor info
  for (const pattern of FIELD_PATTERNS.donorName) {
    if (safeSetTextField(form, pattern, giftIncome.giftGiver || 'Not specified')) break;
  }
  for (const pattern of FIELD_PATTERNS.donorRelationship) {
    if (safeSetTextField(form, pattern, giftIncome.giftGiverRelationship || 'Not specified')) break;
  }

  // Recipient info
  for (const pattern of FIELD_PATTERNS.recipientName) {
    if (safeSetTextField(form, pattern, recipient?.name || '')) break;
  }
  for (const pattern of FIELD_PATTERNS.recipientAddress) {
    if (safeSetTextField(form, pattern, `${data.address}, ${data.city}, ${data.state} ${data.zip}`)) break;
  }

  // Gift amount
  for (const pattern of FIELD_PATTERNS.giftAmount) {
    if (safeSetTextField(form, pattern, formatCurrency(giftIncome.monthlyAmount))) break;
  }
}

/**
 * Fill a flat PDF using measured coordinates
 * Only places data in blank field areas - does NOT draw labels, headers, or boxes
 */
function fillWithCoordinates(
  page: any,
  font: any,
  data: HouseholdData,
  giftIncome: any,
  recipient: any
): void {
  const coords = GIFT_COORDINATES;
  const color = rgb(0, 0, 0);

  // Helper to draw text at a coordinate position
  const drawAt = (fieldName: string, text: string) => {
    const coord = getCoordinate(coords, fieldName);
    if (text && text.trim()) {
      page.drawText(text, {
        x: coord.x,
        y: coord.y,
        size: coord.fontSize || 12,
        font: font,
        color: color,
      });
    }
  };

  // Header property info (only data values)
  drawAt('propertyName', data.propertyName);
  drawAt('unitNumber', data.unitNumber);
  drawAt('effectiveDate', data.effectiveDate);

  // Section A - Donor Information (only data values in blank areas)
  drawAt('donorName', giftIncome.giftGiver || '');
  drawAt('donorRelationship', giftIncome.giftGiverRelationship || '');
  drawAt('donorAddress', giftIncome.giftGiverAddress || '');
  drawAt('donorPhone', giftIncome.giftGiverPhone || '');

  // Section B - Recipient Information (only data values)
  drawAt('recipientName', recipient?.name || '');
  drawAt('recipientAddress', `${data.address}, ${data.city}, ${data.state} ${data.zip}`);
  drawAt('recipientUnit', data.unitNumber);

  // Section C - Gift Details (only data values)
  drawAt('giftAmountMonthly', formatCurrency(giftIncome.monthlyAmount));
  drawAt('giftAmountAnnual', formatCurrency(giftIncome.annualAmount));
  drawAt('giftFrequency', 'Monthly');
  drawAt('giftDuration', 'Ongoing (has been provided for at least 12 months)');

  // Checkbox for continuation (draw X if applicable)
  if (giftIncome.willContinue !== false) {
    drawAt('willContinue', 'X');
  }
}
