// usePriorRecertifications Hook
// Manages prior recertification PDF generation and state
// Supports both TIC and Questionnaire forms with Reducto integration

import { useState, useCallback } from 'react';
import { allPriorRecertifications, PriorRecertificationData } from '@/data/forms/prior-years-data';
import { generateSignedPriorYearTIC } from '@/data/forms/form-generators/prior-year-generator';
import {
  generatePriorYearTICReducto,
  generatePriorYearQuestionnaireReducto,
} from '@/data/forms/form-generators/prior-year-reducto-generator';
import { isReductoConfigured } from '@/services/reducto';

// Map of prior year form IDs to pre-generated paths
const PREGENERATED_PRIOR_FORMS: Record<string, { tic: string; questionnaire: string }> = {
  'recert-2024': {
    tic: '/forms/filled/prior-tic-2024-filled.pdf',
    questionnaire: '/forms/filled/prior-questionnaire-2024-filled.pdf',
  },
  'recert-2023': {
    tic: '/forms/filled/prior-tic-2023-filled.pdf',
    questionnaire: '/forms/filled/prior-questionnaire-2023-filled.pdf',
  },
  'initial-2022': {
    tic: '/forms/filled/prior-tic-2022-filled.pdf',
    questionnaire: '/forms/filled/prior-questionnaire-2022-filled.pdf',
  },
};

interface PriorRecertificationState {
  id: string;
  effectiveDate: string;
  type: string;
  program: string;
  householdSize: number;
  totalIncome: number;
  status: string;
  fileName: string;
  // TIC PDF state
  ticPdfUrl?: string;
  ticPdfBlob?: Blob;
  isGeneratingTic: boolean;
  // Questionnaire PDF state
  questionnairePdfUrl?: string;
  questionnairePdfBlob?: Blob;
  isGeneratingQuestionnaire: boolean;
  // Legacy compatibility
  pdfUrl?: string;
  pdfBlob?: Blob;
  isGenerating: boolean;
  extractedData: {
    household: Array<{
      name: string;
      relationship: string;
      dob: string;
      studentStatus: string;
    }>;
    income: {
      total: number;
      sources: Array<{
        member: string;
        type: string;
        source: string;
        amount: number;
      }>;
    };
    assets: {
      total: number;
      selfCertifiedUnder5000: boolean;
      items: Array<{
        member: string;
        type: string;
        source: string;
        value: number;
        annualIncome: number;
      }>;
    };
    unit: {
      number: string;
      bedrooms: number;
      tenantRent: number;
      utilityAllowance: number;
      rentalAssistance: number;
    };
  };
}

interface UsePriorRecertificationsReturn {
  recertifications: PriorRecertificationState[];
  selectedRecert: PriorRecertificationState | null;
  selectRecert: (id: string) => void;
  clearSelection: () => void;
  generatePdf: (id: string) => Promise<string | null>;
  generateTicPdf: (id: string) => Promise<string | null>;
  generateQuestionnairePdf: (id: string) => Promise<string | null>;
  isGeneratingPdf: boolean;
  isReductoEnabled: boolean;
}

// Transform PriorRecertificationData to PriorRecertificationState
function transformToState(recert: PriorRecertificationData): PriorRecertificationState {
  const data = recert.householdData;

  // Calculate income by type
  const incomeByType: Record<string, { member: string; type: string; source: string; amount: number }[]> = {};
  data.incomeSources.forEach(source => {
    const typeLabel = source.type === 'employment' ? 'Employment' :
                      source.type === 'social-security' ? 'Social Security' :
                      source.type === 'child-support' ? 'Child Support' :
                      source.type === 'cash-gifts' ? 'Regular Cash Gifts' :
                      source.type === 'pension' ? 'Pension' : 'Other';

    const sourceLabel = source.type === 'cash-gifts' ? `Family (${source.giftGiver})` :
                        source.type === 'social-security' ? 'SSA' : source.source;

    if (!incomeByType[source.memberId]) {
      incomeByType[source.memberId] = [];
    }
    incomeByType[source.memberId].push({
      member: source.memberName,
      type: typeLabel,
      source: sourceLabel,
      amount: source.annualAmount,
    });
  });

  const incomeSources = Object.values(incomeByType).flat();

  return {
    id: recert.id,
    effectiveDate: recert.effectiveDate,
    type: recert.type,
    program: `${data.program} ${data.amiLevel}`,
    householdSize: data.members.length,
    totalIncome: data.totalAnnualIncome,
    status: recert.status,
    fileName: `${data.unitNumber}_garcia_${recert.type === 'Initial Certification' ? 'ic' : 'ar'}_${recert.effectiveDate.replace(/\s/g, '').replace(/,/g, '')}.pdf`,
    isGenerating: false,
    isGeneratingTic: false,
    isGeneratingQuestionnaire: false,
    extractedData: {
      household: data.members.map(m => ({
        name: m.name,
        relationship: m.role === 'Head' ? 'Head' : m.relationship || m.role,
        dob: m.dateOfBirth,
        studentStatus: 'Not a Student',
      })),
      income: {
        total: data.totalAnnualIncome,
        sources: incomeSources,
      },
      assets: {
        total: data.totalAssetValue,
        selfCertifiedUnder5000: data.totalAssetValue < 5000,
        items: data.assets.map(a => ({
          member: a.memberName,
          type: a.type.charAt(0).toUpperCase() + a.type.slice(1),
          source: a.institution,
          value: a.currentValue,
          annualIncome: a.annualIncome || 0,
        })),
      },
      unit: {
        number: data.unitNumber,
        bedrooms: 2, // Default for Garcia household
        tenantRent: data.tenantRent,
        utilityAllowance: data.utilityAllowance,
        rentalAssistance: 0,
      },
    },
  };
}

export function usePriorRecertifications(): UsePriorRecertificationsReturn {
  const [recertifications, setRecertifications] = useState<PriorRecertificationState[]>(
    allPriorRecertifications.map(transformToState)
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const isReductoEnabled = isReductoConfigured();

  const selectedRecert = selectedId
    ? recertifications.find(r => r.id === selectedId) || null
    : null;

  const selectRecert = useCallback((id: string) => {
    setSelectedId(id);
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedId(null);
  }, []);

  /**
   * Generate TIC PDF for a prior recertification
   * Priority: Pre-generated > Reducto > pdf-lib
   */
  const generateTicPdf = useCallback(async (id: string): Promise<string | null> => {
    const originalRecert = allPriorRecertifications.find(r => r.id === id);
    if (!originalRecert) {
      console.error(`Recertification ${id} not found`);
      return null;
    }

    // Check if we already have a TIC PDF URL
    const existingRecert = recertifications.find(r => r.id === id);
    if (existingRecert?.ticPdfUrl) {
      return existingRecert.ticPdfUrl;
    }

    setIsGeneratingPdf(true);

    // Mark as generating TIC
    setRecertifications(prev =>
      prev.map(r => r.id === id ? { ...r, isGeneratingTic: true, isGenerating: true } : r)
    );

    try {
      let blob: Blob;
      let url: string;

      // Check for pre-generated form first
      if (PREGENERATED_PRIOR_FORMS[id]) {
        const path = PREGENERATED_PRIOR_FORMS[id].tic;
        try {
          console.log(`Checking for pre-generated prior TIC at ${path}...`);
          const response = await fetch(path);
          if (response.ok) {
            console.log(`Using pre-generated prior TIC for ${id}`);
            blob = await response.blob();
            url = URL.createObjectURL(blob);

            // Update state with PDF URL
            setRecertifications(prev =>
              prev.map(r => r.id === id ? {
                ...r,
                ticPdfUrl: url,
                ticPdfBlob: blob,
                pdfUrl: url, // Legacy compatibility
                pdfBlob: blob,
                isGeneratingTic: false,
                isGenerating: false,
              } : r)
            );

            setIsGeneratingPdf(false);
            return url;
          }
        } catch (e) {
          console.log(`Pre-generated prior TIC not available for ${id}, falling back to dynamic generation`);
        }
      }

      // Fall back to dynamic generation
      // Use Reducto if configured, otherwise fall back to pdf-lib
      if (isReductoEnabled) {
        console.log(`Generating TIC for ${id} via Reducto...`);
        blob = await generatePriorYearTICReducto(originalRecert);
      } else {
        console.log(`Generating TIC for ${id} via pdf-lib fallback...`);
        blob = await generateSignedPriorYearTIC(originalRecert);
      }

      url = URL.createObjectURL(blob);

      // Update state with PDF URL
      setRecertifications(prev =>
        prev.map(r => r.id === id ? {
          ...r,
          ticPdfUrl: url,
          ticPdfBlob: blob,
          pdfUrl: url, // Legacy compatibility
          pdfBlob: blob,
          isGeneratingTic: false,
          isGenerating: false,
        } : r)
      );

      setIsGeneratingPdf(false);
      return url;
    } catch (error) {
      console.error(`Error generating TIC PDF for ${id}:`, error);

      setRecertifications(prev =>
        prev.map(r => r.id === id ? { ...r, isGeneratingTic: false, isGenerating: false } : r)
      );

      setIsGeneratingPdf(false);
      return null;
    }
  }, [recertifications, isReductoEnabled]);

  /**
   * Generate Questionnaire PDF for a prior recertification
   * Priority: Pre-generated > Reducto > pdf-lib
   */
  const generateQuestionnairePdf = useCallback(async (id: string): Promise<string | null> => {
    const originalRecert = allPriorRecertifications.find(r => r.id === id);
    if (!originalRecert) {
      console.error(`Recertification ${id} not found`);
      return null;
    }

    // Check if we already have a Questionnaire PDF URL
    const existingRecert = recertifications.find(r => r.id === id);
    if (existingRecert?.questionnairePdfUrl) {
      return existingRecert.questionnairePdfUrl;
    }

    setIsGeneratingPdf(true);

    // Mark as generating Questionnaire
    setRecertifications(prev =>
      prev.map(r => r.id === id ? { ...r, isGeneratingQuestionnaire: true } : r)
    );

    try {
      let blob: Blob;
      let url: string;

      // Check for pre-generated form first
      if (PREGENERATED_PRIOR_FORMS[id]) {
        const path = PREGENERATED_PRIOR_FORMS[id].questionnaire;
        try {
          console.log(`Checking for pre-generated prior Questionnaire at ${path}...`);
          const response = await fetch(path);
          if (response.ok) {
            console.log(`Using pre-generated prior Questionnaire for ${id}`);
            blob = await response.blob();
            url = URL.createObjectURL(blob);

            // Update state with PDF URL
            setRecertifications(prev =>
              prev.map(r => r.id === id ? {
                ...r,
                questionnairePdfUrl: url,
                questionnairePdfBlob: blob,
                isGeneratingQuestionnaire: false,
              } : r)
            );

            setIsGeneratingPdf(false);
            return url;
          }
        } catch (e) {
          console.log(`Pre-generated prior Questionnaire not available for ${id}, falling back to dynamic generation`);
        }
      }

      // Fall back to dynamic generation
      console.log(`Generating Questionnaire for ${id}...`);
      blob = await generatePriorYearQuestionnaireReducto(originalRecert);
      url = URL.createObjectURL(blob);

      // Update state with PDF URL
      setRecertifications(prev =>
        prev.map(r => r.id === id ? {
          ...r,
          questionnairePdfUrl: url,
          questionnairePdfBlob: blob,
          isGeneratingQuestionnaire: false,
        } : r)
      );

      setIsGeneratingPdf(false);
      return url;
    } catch (error) {
      console.error(`Error generating Questionnaire PDF for ${id}:`, error);

      setRecertifications(prev =>
        prev.map(r => r.id === id ? { ...r, isGeneratingQuestionnaire: false } : r)
      );

      setIsGeneratingPdf(false);
      return null;
    }
  }, [recertifications]);

  /**
   * Legacy: Generate PDF (defaults to TIC)
   * Kept for backward compatibility
   */
  const generatePdf = useCallback(async (id: string): Promise<string | null> => {
    return generateTicPdf(id);
  }, [generateTicPdf]);

  return {
    recertifications,
    selectedRecert,
    selectRecert,
    clearSelection,
    generatePdf,
    generateTicPdf,
    generateQuestionnairePdf,
    isGeneratingPdf,
    isReductoEnabled,
  };
}
