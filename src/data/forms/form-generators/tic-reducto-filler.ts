// TIC Form Filler using Reducto API
// Uses natural language instructions to fill the Tenant Income Certification form

import { HouseholdData } from '../form-types';
import { uploadDocument, editDocument } from '@/services/reducto';
import { generateTICInstructions } from '../reducto-generators';

// Template path (served from public folder)
const TIC_TEMPLATE_PATH = '/forms/Tenant-Income-Certification-rev-9-2024 (1).pdf';

/**
 * Load the TIC template PDF from the public folder
 */
async function loadTemplate(): Promise<Blob> {
  const response = await fetch(TIC_TEMPLATE_PATH);
  if (!response.ok) {
    throw new Error(`Failed to load TIC template: ${response.status} ${response.statusText}`);
  }
  return response.blob();
}

/**
 * Fill the TIC form using Reducto's Edit API
 *
 * @param data - Household data to fill the form with
 * @returns Blob of the filled PDF
 */
export async function fillTICTemplateWithReducto(data: HouseholdData): Promise<Blob> {
  console.log('Reducto: Filling TIC form...');

  // Load the template
  const templateBlob = await loadTemplate();

  // Upload to Reducto
  const documentUrl = await uploadDocument(templateBlob);
  console.log('Reducto: TIC template uploaded:', documentUrl);

  // Generate instructions
  const instructions = generateTICInstructions(data);
  console.log('Reducto: TIC instructions generated');

  // Edit the document
  const filledPdf = await editDocument(documentUrl, instructions);
  console.log('Reducto: TIC form filled successfully');

  return filledPdf;
}
