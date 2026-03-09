// Under $5,000 Asset Certification Template Filler
// Uses pdf-lib to fill the official asset certification template
// IMPORTANT: This filler only places DATA in blank field areas
// It does NOT draw section headers, labels, table headers, or boxes (those are in the template)

import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { HouseholdData } from '../form-types';
import {
  loadPdfTemplate,
  savePdfAsBlob,
  formatCurrency,
  getFormFields,
  safeSetTextField
} from '../pdf-utils';
import { ASSET_CERT_COORDINATES, getCoordinate } from '../field-coordinates';

const TEMPLATE_PATH = '/forms/Under-5000-Asset-Certification.pdf';

// Common field name patterns for form-based PDFs
const FIELD_PATTERNS = {
  propertyName: ['PropertyName', 'Property', 'property_name'],
  unitNumber: ['UnitNumber', 'Unit', 'unit_number'],
  address: ['Address', 'PropertyAddress', 'address'],
  effectiveDate: ['EffectiveDate', 'Date', 'effective_date'],
  totalAssets: ['TotalAssets', 'Assets', 'total_assets'],
};

export async function fillAssetCertTemplate(data: HouseholdData): Promise<Blob> {
  let pdfDoc: PDFDocument;

  try {
    pdfDoc = await loadPdfTemplate(TEMPLATE_PATH);
  } catch (error) {
    console.warn('Failed to load asset cert template, generating from scratch:', error);
    const { generateAssetCertificationForm } = await import('./asset-certification-generator');
    return generateAssetCertificationForm(data);
  }

  const pages = pdfDoc.getPages();
  const firstPage = pages[0];
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const form = pdfDoc.getForm();

  // Check if this PDF has form fields
  const fieldsFound = getFormFields(pdfDoc);
  const hasFormFields = fieldsFound.length > 0;

  if (hasFormFields) {
    // Strategy A: Fill using form fields
    console.log('Asset cert template has form fields, using form fill strategy');
    fillFormFields(form, data);
    form.flatten();
  } else {
    // Strategy B: Flat PDF - use coordinate-based text overlay
    console.log('Asset cert template is flat, using coordinate overlay strategy');
    fillWithCoordinates(firstPage, font, data);
  }

  return savePdfAsBlob(pdfDoc);
}

/**
 * Fill form fields if the PDF has them
 */
function fillFormFields(form: any, data: HouseholdData): void {
  // Header fields
  for (const pattern of FIELD_PATTERNS.propertyName) {
    if (safeSetTextField(form, pattern, data.propertyName)) break;
  }
  for (const pattern of FIELD_PATTERNS.unitNumber) {
    if (safeSetTextField(form, pattern, data.unitNumber)) break;
  }
  for (const pattern of FIELD_PATTERNS.address) {
    if (safeSetTextField(form, pattern, `${data.address}, ${data.city}, ${data.state} ${data.zip}`)) break;
  }
  for (const pattern of FIELD_PATTERNS.effectiveDate) {
    if (safeSetTextField(form, pattern, data.effectiveDate)) break;
  }
  for (const pattern of FIELD_PATTERNS.totalAssets) {
    if (safeSetTextField(form, pattern, formatCurrency(data.totalAssetValue))) break;
  }

  // Try to fill member name fields
  data.members.forEach((member, index) => {
    const memberPatterns = [`Member${index + 1}`, `member_${index + 1}`, `Name${index + 1}`];
    for (const pattern of memberPatterns) {
      if (safeSetTextField(form, pattern, member.name)) break;
    }
  });

  // Try to fill asset fields
  data.assets.forEach((asset, index) => {
    const typePatterns = [`AssetType${index + 1}`, `asset_type_${index + 1}`];
    const instPatterns = [`Institution${index + 1}`, `institution_${index + 1}`];
    const valuePatterns = [`Value${index + 1}`, `value_${index + 1}`];

    for (const pattern of typePatterns) {
      if (safeSetTextField(form, pattern, asset.type)) break;
    }
    for (const pattern of instPatterns) {
      if (safeSetTextField(form, pattern, asset.institution)) break;
    }
    for (const pattern of valuePatterns) {
      if (safeSetTextField(form, pattern, formatCurrency(asset.currentValue))) break;
    }
  });
}

/**
 * Fill a flat PDF using measured coordinates
 * Only places data in blank field areas - does NOT draw labels, headers, or boxes
 */
function fillWithCoordinates(page: any, font: any, data: HouseholdData): void {
  const coords = ASSET_CERT_COORDINATES;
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

  // Property info header (data only - no labels or boxes)
  drawAt('propertyName', data.propertyName);
  drawAt('unitNumber', data.unitNumber);
  drawAt('address', `${data.address}, ${data.city}, ${data.state} ${data.zip}`);
  drawAt('effectiveDate', data.effectiveDate);

  // Household members table (data rows only - no table headers or "HOUSEHOLD MEMBERS" label)
  data.members.forEach((member, index) => {
    if (index >= 4) return; // Max 4 visible rows typically
    const rowNum = index + 1;

    drawAt(`member${rowNum}_name`, member.name);
    drawAt(`member${rowNum}_relationship`, member.role === 'Head' ? 'Self' : member.relationship || member.role);
    drawAt(`member${rowNum}_dob`, member.dateOfBirth);
    drawAt(`member${rowNum}_ssn`, member.ssnLast4);
  });

  // Asset listing table (data rows only - no table headers or "ASSET LISTING" label)
  if (data.assets.length === 0) {
    // If no assets, we could optionally draw "None" in first row
    // but typically the template handles empty state
  } else {
    data.assets.forEach((asset, index) => {
      if (index >= 3) return; // Max 3 visible asset rows typically
      const rowNum = index + 1;

      drawAt(`asset${rowNum}_member`, asset.memberName);
      drawAt(`asset${rowNum}_type`, asset.type.charAt(0).toUpperCase() + asset.type.slice(1));
      drawAt(`asset${rowNum}_institution`, asset.institution);
      drawAt(`asset${rowNum}_value`, formatCurrency(asset.currentValue));
    });
  }

  // Total assets
  drawAt('totalAssets', formatCurrency(data.totalAssetValue));

  // Qualification checkbox (draw X if assets are under $5,000)
  if (data.totalAssetValue < 5000) {
    drawAt('qualifies', 'X');
  }
}
