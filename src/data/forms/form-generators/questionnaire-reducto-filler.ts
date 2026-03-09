// Questionnaire Form Filler using Reducto API
// Uses natural language instructions to fill the Household Eligibility Questionnaire

import { HouseholdData } from '../form-types';
import { uploadDocument, editDocument } from '@/services/reducto';
import { generateQuestionnaireInstructions } from '../reducto-generators';

// Template path (served from public folder)
const QUESTIONNAIRE_TEMPLATE_PATH = '/forms/Household-Eligibilty-Questionnaire-2024.pdf';

/**
 * Load the Questionnaire template PDF from the public folder
 */
async function loadTemplate(): Promise<Blob> {
  const response = await fetch(QUESTIONNAIRE_TEMPLATE_PATH);
  if (!response.ok) {
    throw new Error(`Failed to load Questionnaire template: ${response.status} ${response.statusText}`);
  }
  return response.blob();
}

/**
 * Fill the Questionnaire form using Reducto's Edit API
 *
 * @param data - Household data to fill the form with
 * @returns Blob of the filled PDF
 */
export async function fillQuestionnaireTemplateWithReducto(data: HouseholdData): Promise<Blob> {
  console.log('Reducto: Filling Questionnaire form...');

  // Load the template
  const templateBlob = await loadTemplate();

  // Upload to Reducto
  const documentUrl = await uploadDocument(templateBlob);
  console.log('Reducto: Questionnaire template uploaded:', documentUrl);

  // Generate instructions
  const instructions = generateQuestionnaireInstructions(data);
  console.log('Reducto: Questionnaire instructions generated');

  // Edit the document
  const filledPdf = await editDocument(documentUrl, instructions);
  console.log('Reducto: Questionnaire form filled successfully');

  return filledPdf;
}
