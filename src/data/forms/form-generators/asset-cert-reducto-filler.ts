// Asset Certification Form Filler using Reducto API
// Uses natural language instructions to fill the Under $5,000 Asset Certification form

import { HouseholdData } from '../form-types';
import { uploadDocument, editDocument } from '@/services/reducto';
import { generateAssetCertInstructions } from '../reducto-generators';

// Template path (served from public folder)
const ASSET_CERT_TEMPLATE_PATH = '/forms/Under-5000-Asset-Certification.pdf';

/**
 * Load the Asset Certification template PDF from the public folder
 */
async function loadTemplate(): Promise<Blob> {
  const response = await fetch(ASSET_CERT_TEMPLATE_PATH);
  if (!response.ok) {
    throw new Error(`Failed to load Asset Certification template: ${response.status} ${response.statusText}`);
  }
  return response.blob();
}

/**
 * Fill the Asset Certification form using Reducto's Edit API
 *
 * @param data - Household data to fill the form with
 * @returns Blob of the filled PDF
 */
export async function fillAssetCertTemplateWithReducto(data: HouseholdData): Promise<Blob> {
  console.log('Reducto: Filling Asset Certification form...');

  // Load the template
  const templateBlob = await loadTemplate();

  // Upload to Reducto
  const documentUrl = await uploadDocument(templateBlob);
  console.log('Reducto: Asset Certification template uploaded:', documentUrl);

  // Generate instructions
  const instructions = generateAssetCertInstructions(data);
  console.log('Reducto: Asset Certification instructions generated');

  // Edit the document
  const filledPdf = await editDocument(documentUrl, instructions);
  console.log('Reducto: Asset Certification form filled successfully');

  return filledPdf;
}
