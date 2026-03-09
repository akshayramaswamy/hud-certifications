// useDraftForms Hook
// Manages draft form generation and state

import { useState, useEffect, useCallback } from "react";
import { DraftForm, FormStatus, garciaHouseholdData } from "@/data/forms/form-types";
import {
  generateTICForm,
  generateTICFormPdfCo,
  generateTICFormReducto,
  generateQuestionnaireForm,
  generateQuestionnaireFormPdfCo,
  generateQuestionnaireFormReducto,
  generatePaystubForm,
  generateSSALetterForm,
  generateGiftAffidavitForm,
  generateGiftAffidavitFormReducto,
  generateAssetCertificationForm,
  generateAssetCertificationFormReducto,
  generateVOECorrespondenceRiccardo,
  generateVOECorrespondenceMaria,
  generateGiftCorrespondenceMaria,
  generateVOERiccardo,
  generateGiftLetterMaria,
} from "@/data/forms/form-generators";
import { isPdfCoConfigured } from "@/services/pdfco";
import { isReductoConfigured } from "@/services/reducto";

// Map of form IDs to pre-generated file paths
// Using manually filled forms from ManualFormsReducto2025 directory
const PREGENERATED_FORMS: Record<string, string> = {
  'tic': '/forms/ManualFormsReducto2025/edited-Tenant-Income-Certification-rev-9-2024 (1) (1).pdf',
  'questionnaire': '/forms/ManualFormsReducto2025/edited-Household-Eligibilty-Questionnaire-2024.pdf',
  'gift-affidavit': '/forms/ManualFormsReducto2025/edited-Gift-Income-Verification-2024.pdf',
  'asset-cert': '/forms/ManualFormsReducto2025/edited-Under-5000-Asset-Certification.pdf',
  'paystub-1': '/forms/filled/paystub-1-filled.pdf',
  'paystub-2': '/forms/filled/paystub-2-filled.pdf',
  'paystub-3': '/forms/filled/paystub-3-filled.pdf',
  'ssa-letter': '/forms/filled/ssa-letter-filled.pdf',
};

interface UseDraftFormsReturn {
  forms: DraftForm[];
  selectedForm: DraftForm | null;
  isGenerating: boolean;
  totalReady: number;
  selectForm: (formId: string) => void;
  regenerateForm: (formId: string) => Promise<void>;
  regenerateAll: () => Promise<void>;
  downloadForm: (formId: string) => void;
  downloadAll: () => void;
}

// Initial form definitions
const initialFormDefinitions: Omit<DraftForm, "status" | "pdfBlob" | "pdfUrl">[] = [
  {
    id: "tic",
    type: "tic",
    name: "HUD-50059 — Owner's Certification of Compliance",
    applicant: "Household",
    description: "Section 8 PBRA certification form: household composition, income, TTP, HAP, and contract rent. Submitted to TRACS as MAT10.",
    category: "lihtc-rightsource",
  },
  {
    id: "questionnaire",
    type: "questionnaire",
    name: "HUD-9887 — Notice and Consent for Release of Information",
    applicant: "Household",
    description: "Authorizes HUD and owner/agent to obtain income information from third-party sources. Required at move-in and annual recertification.",
    category: "lihtc-rightsource",
  },
  {
    id: "gift-affidavit",
    type: "gift-affidavit",
    name: "Cash Gift Affidavit",
    applicant: "Maria Garcia",
    description: "Gift income from Rosa Martinez ($300/mo) — HUD 4350.3 gift income verification",
    category: "lihtc-rightsource",
  },
  {
    id: "asset-cert",
    type: "asset-certification",
    name: "Asset Certification — Under $50,000 HOTMA Threshold",
    applicant: "Riccardo Garcia",
    description: "Self-certified savings $3,500 — under HOTMA $50,000 threshold; no imputed income applies",
    category: "lihtc-rightsource",
  },
  {
    id: "paystub-1",
    type: "paystub",
    name: "Pay Stub #1",
    applicant: "Riccardo Garcia",
    description: "City of Philadelphia employment ($42,475/yr) - Most Recent",
    category: "supporting-evidence",
  },
  {
    id: "paystub-2",
    type: "paystub",
    name: "Pay Stub #2",
    applicant: "Riccardo Garcia",
    description: "City of Philadelphia employment ($42,475/yr) - Previous",
    category: "supporting-evidence",
  },
  {
    id: "paystub-3",
    type: "paystub",
    name: "Pay Stub #3",
    applicant: "Riccardo Garcia",
    description: "City of Philadelphia employment ($42,475/yr) - Earlier",
    category: "supporting-evidence",
  },
  {
    id: "ssa-letter",
    type: "ssa-award-letter",
    name: "SSA Award Letter",
    applicant: "Riccardo Garcia",
    description: "Social Security benefits ($1,200/mo)",
    category: "supporting-evidence",
  },
  // Third Party Verification Documents
  {
    id: "voe-correspondence-riccardo",
    type: "email-correspondence",
    name: "VOE Email Correspondence - Riccardo",
    applicant: "Riccardo Garcia",
    description: "Email thread with City of Philadelphia HR",
    category: "third-party-verification",
  },
  {
    id: "voe-correspondence-maria",
    type: "email-correspondence",
    name: "VOE Email Correspondence - Maria",
    applicant: "Maria Garcia",
    description: "Email thread with Target HR (Pending)",
    category: "third-party-verification",
  },
  {
    id: "gift-correspondence-maria",
    type: "email-correspondence",
    name: "Gift Letter Email Correspondence",
    applicant: "Maria Garcia",
    description: "Email thread for gift letter verification",
    category: "third-party-verification",
  },
  {
    id: "voe-form-riccardo",
    type: "voe-form",
    name: "Signed VOE - Riccardo",
    applicant: "Riccardo Garcia",
    description: "City of Philadelphia - Received Jan 8, 2025",
    category: "third-party-verification",
  },
  {
    id: "gift-letter-form-maria",
    type: "gift-letter-form",
    name: "Signed Gift Letter - Maria",
    applicant: "Maria Garcia",
    description: "Notarized gift letter from Rosa Martinez",
    category: "third-party-verification",
  },
];

export function useDraftForms(): UseDraftFormsReturn {
  const [forms, setForms] = useState<DraftForm[]>(
    initialFormDefinitions.map((def) => ({
      ...def,
      status: "generating" as FormStatus,
    }))
  );
  const [selectedFormId, setSelectedFormId] = useState<string>("tic");
  const [isGenerating, setIsGenerating] = useState(true);

  // Generate a single form
  // Priority: Pre-generated > Reducto > pdf.co > local pdf-lib
  const generateForm = useCallback(async (formId: string): Promise<{ blob: Blob; url: string } | null> => {
    try {
      let blob: Blob;

      // Check for pre-generated form first
      if (PREGENERATED_FORMS[formId]) {
        try {
          const response = await fetch(PREGENERATED_FORMS[formId]);
          if (response.ok) {
            console.log(`Using pre-generated form for ${formId}`);
            blob = await response.blob();
            const url = URL.createObjectURL(blob);
            return { blob, url };
          }
        } catch (e) {
          console.log(`Pre-generated form not available for ${formId}, falling back to dynamic generation`);
        }
      }

      // Fall back to dynamic generation
      switch (formId) {
        case "tic":
          // Priority: Reducto > pdf.co > local pdf-lib
          if (isReductoConfigured()) {
            console.log('Using Reducto for TIC form generation');
            blob = await generateTICFormReducto(garciaHouseholdData);
          } else if (isPdfCoConfigured()) {
            console.log('Using pdf.co for TIC form generation');
            blob = await generateTICFormPdfCo(garciaHouseholdData);
          } else {
            console.log('Using local pdf-lib for TIC form generation');
            blob = await generateTICForm(garciaHouseholdData);
          }
          break;
        case "questionnaire":
          // Priority: Reducto > pdf.co > local pdf-lib
          if (isReductoConfigured()) {
            console.log('Using Reducto for Questionnaire form generation');
            blob = await generateQuestionnaireFormReducto(garciaHouseholdData);
          } else if (isPdfCoConfigured()) {
            console.log('Using pdf.co for Questionnaire form generation');
            blob = await generateQuestionnaireFormPdfCo(garciaHouseholdData);
          } else {
            console.log('Using local pdf-lib for Questionnaire form generation');
            blob = await generateQuestionnaireForm(garciaHouseholdData);
          }
          break;
        case "paystub-1":
          blob = await generatePaystubForm(garciaHouseholdData, 0);
          break;
        case "paystub-2":
          blob = await generatePaystubForm(garciaHouseholdData, 1);
          break;
        case "paystub-3":
          blob = await generatePaystubForm(garciaHouseholdData, 2);
          break;
        case "ssa-letter":
          blob = await generateSSALetterForm(garciaHouseholdData);
          break;
        case "gift-affidavit":
          // Priority: Reducto > local pdf-lib
          if (isReductoConfigured()) {
            console.log('Using Reducto for Gift Affidavit form generation');
            blob = await generateGiftAffidavitFormReducto(garciaHouseholdData);
          } else {
            console.log('Using local pdf-lib for Gift Affidavit form generation');
            blob = await generateGiftAffidavitForm(garciaHouseholdData);
          }
          break;
        case "asset-cert":
          // Priority: Reducto > local pdf-lib
          if (isReductoConfigured()) {
            console.log('Using Reducto for Asset Certification form generation');
            blob = await generateAssetCertificationFormReducto(garciaHouseholdData);
          } else {
            console.log('Using local pdf-lib for Asset Certification form generation');
            blob = await generateAssetCertificationForm(garciaHouseholdData);
          }
          break;
        // Third Party Verification documents
        case "voe-correspondence-riccardo":
          blob = await generateVOECorrespondenceRiccardo();
          break;
        case "voe-correspondence-maria":
          blob = await generateVOECorrespondenceMaria();
          break;
        case "gift-correspondence-maria":
          blob = await generateGiftCorrespondenceMaria();
          break;
        case "voe-form-riccardo":
          blob = await generateVOERiccardo();
          break;
        case "gift-letter-form-maria":
          blob = await generateGiftLetterMaria();
          break;
        default:
          throw new Error(`Unknown form type: ${formId}`);
      }

      const url = URL.createObjectURL(blob);
      return { blob, url };
    } catch (error) {
      console.error(`Error generating form ${formId}:`, error);
      return null;
    }
  }, []);

  // Generate all forms on mount
  useEffect(() => {
    const generateAllForms = async () => {
      setIsGenerating(true);

      const updatedForms = await Promise.all(
        forms.map(async (form) => {
          const result = await generateForm(form.id);
          if (result) {
            return {
              ...form,
              status: "ready" as FormStatus,
              pdfBlob: result.blob,
              pdfUrl: result.url,
            };
          } else {
            return {
              ...form,
              status: "error" as FormStatus,
              errorMessage: "Failed to generate form",
            };
          }
        })
      );

      setForms(updatedForms);
      setIsGenerating(false);
    };

    generateAllForms();

    // Cleanup URLs on unmount
    return () => {
      forms.forEach((form) => {
        if (form.pdfUrl) {
          URL.revokeObjectURL(form.pdfUrl);
        }
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Select a form
  const selectForm = useCallback((formId: string) => {
    setSelectedFormId(formId);
  }, []);

  // Regenerate a single form
  const regenerateForm = useCallback(
    async (formId: string) => {
      setForms((prev) =>
        prev.map((f) =>
          f.id === formId ? { ...f, status: "generating" as FormStatus } : f
        )
      );

      const result = await generateForm(formId);

      setForms((prev) =>
        prev.map((f) => {
          if (f.id !== formId) return f;

          // Revoke old URL if exists
          if (f.pdfUrl) {
            URL.revokeObjectURL(f.pdfUrl);
          }

          if (result) {
            return {
              ...f,
              status: "ready" as FormStatus,
              pdfBlob: result.blob,
              pdfUrl: result.url,
              errorMessage: undefined,
            };
          } else {
            return {
              ...f,
              status: "error" as FormStatus,
              errorMessage: "Failed to regenerate form",
            };
          }
        })
      );
    },
    [generateForm]
  );

  // Regenerate all forms
  const regenerateAll = useCallback(async () => {
    setIsGenerating(true);
    setForms((prev) =>
      prev.map((f) => ({ ...f, status: "generating" as FormStatus }))
    );

    const updatedForms = await Promise.all(
      forms.map(async (form) => {
        // Revoke old URL if exists
        if (form.pdfUrl) {
          URL.revokeObjectURL(form.pdfUrl);
        }

        const result = await generateForm(form.id);
        if (result) {
          return {
            ...form,
            status: "ready" as FormStatus,
            pdfBlob: result.blob,
            pdfUrl: result.url,
            errorMessage: undefined,
          };
        } else {
          return {
            ...form,
            status: "error" as FormStatus,
            errorMessage: "Failed to generate form",
          };
        }
      })
    );

    setForms(updatedForms);
    setIsGenerating(false);
  }, [forms, generateForm]);

  // Download a single form
  const downloadForm = useCallback(
    (formId: string) => {
      const form = forms.find((f) => f.id === formId);
      if (!form || !form.pdfBlob) return;

      const link = document.createElement("a");
      link.href = URL.createObjectURL(form.pdfBlob);
      link.download = `${form.name.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    [forms]
  );

  // Download all forms as individual files
  const downloadAll = useCallback(() => {
    forms.forEach((form) => {
      if (form.status === "ready" && form.pdfBlob) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(form.pdfBlob);
        link.download = `${form.name.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    });
  }, [forms]);

  // Get selected form
  const selectedForm = forms.find((f) => f.id === selectedFormId) || null;

  // Count ready forms
  const totalReady = forms.filter((f) => f.status === "ready").length;

  return {
    forms,
    selectedForm,
    isGenerating,
    totalReady,
    selectForm,
    regenerateForm,
    regenerateAll,
    downloadForm,
    downloadAll,
  };
}
