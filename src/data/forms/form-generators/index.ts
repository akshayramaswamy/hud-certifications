// Form Generators Index
// Export all form generator functions

// Reducto API fillers (AI-powered natural language form filling)
export { fillTICTemplateWithReducto as generateTICFormReducto } from "./tic-reducto-filler";
export { fillQuestionnaireTemplateWithReducto as generateQuestionnaireFormReducto } from "./questionnaire-reducto-filler";
export { fillGiftAffidavitTemplateWithReducto as generateGiftAffidavitFormReducto } from "./gift-affidavit-reducto-filler";
export { fillAssetCertTemplateWithReducto as generateAssetCertificationFormReducto } from "./asset-cert-reducto-filler";

// Template fillers (use official PDF templates with pdf-lib)
export { fillTICTemplate as generateTICForm, fillTICTemplateWithPdfCo as generateTICFormPdfCo, fillTICTemplateWithPdfCoCoordinates as generateTICFormPdfCoLegacy, discoverTICFields } from "./tic-template-filler";
export { fillQuestionnaireTemplate as generateQuestionnaireForm, fillQuestionnaireTemplateWithPdfCo as generateQuestionnaireFormPdfCo, discoverQuestionnaireFields } from "./questionnaire-template-filler";
export { fillGiftAffidavitTemplate as generateGiftAffidavitForm } from "./gift-affidavit-template-filler";
export { fillAssetCertTemplate as generateAssetCertificationForm } from "./asset-cert-template-filler";

// jsPDF generators (no official templates available)
export { generatePaystubForm } from "./paystub-generator";
export { generateSSALetterForm } from "./ssa-letter-generator";

// Third Party Verification generators
export {
  generateEmailCorrespondencePdf,
  generateVOECorrespondenceRiccardo,
  generateVOECorrespondenceMaria,
  generateGiftCorrespondenceMaria,
} from "./verification-email-generator";
export { generateVOEForm, generateVOERiccardo } from "./voe-form-generator";
export { generateGiftLetterForm, generateGiftLetterMaria } from "./gift-letter-form-generator";

// Legacy jsPDF generators (kept for fallback)
export { generateTICForm as generateTICFormLegacy } from "./tic-generator";
export { generateQuestionnaireForm as generateQuestionnaireFormLegacy } from "./questionnaire-generator";
export { generateGiftAffidavitForm as generateGiftAffidavitFormLegacy } from "./gift-affidavit-generator";
export { generateAssetCertificationForm as generateAssetCertificationFormLegacy } from "./asset-certification-generator";
