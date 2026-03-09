// Gift Affidavit Form Filler using Reducto API
// Uses natural language instructions to fill the Gift Income Verification form

import { HouseholdData } from '../form-types';
import { uploadDocument, editDocument } from '@/services/reducto';
import { generateGiftAffidavitInstructions, getDefaultGiftIncomeSourceId } from '../reducto-generators';

// Template path (served from public folder)
const GIFT_AFFIDAVIT_TEMPLATE_PATH = '/forms/Gift-Income-Verification-2024.pdf';

/**
 * Load the Gift Affidavit template PDF from the public folder
 */
async function loadTemplate(): Promise<Blob> {
  const response = await fetch(GIFT_AFFIDAVIT_TEMPLATE_PATH);
  if (!response.ok) {
    throw new Error(`Failed to load Gift Affidavit template: ${response.status} ${response.statusText}`);
  }
  return response.blob();
}

/**
 * Fill the Gift Affidavit form using Reducto's Edit API
 *
 * @param data - Household data to fill the form with
 * @param incomeSourceId - Optional specific income source ID (defaults to first cash gift income)
 * @returns Blob of the filled PDF
 */
export async function fillGiftAffidavitTemplateWithReducto(
  data: HouseholdData,
  incomeSourceId?: string
): Promise<Blob> {
  console.log('Reducto: Filling Gift Affidavit form...');

  // Get the income source ID
  const sourceId = incomeSourceId || getDefaultGiftIncomeSourceId(data);
  if (!sourceId) {
    throw new Error('No cash gift income source found in household data');
  }

  // Load the template
  const templateBlob = await loadTemplate();

  // Upload to Reducto
  const documentUrl = await uploadDocument(templateBlob);
  console.log('Reducto: Gift Affidavit template uploaded:', documentUrl);

  // Generate instructions
  const instructions = generateGiftAffidavitInstructions(data, sourceId);
  console.log('Reducto: Gift Affidavit instructions generated');

  // Edit the document
  const filledPdf = await editDocument(documentUrl, instructions);
  console.log('Reducto: Gift Affidavit form filled successfully');

  return filledPdf;
}
