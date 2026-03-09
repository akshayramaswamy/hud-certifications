// pdf.co API Service
// Cloud-based PDF form filling with reliable field discovery

const PDFCO_API_KEY = import.meta.env.VITE_PDFCO_API_KEY;
const BASE_URL = 'https://api.pdf.co/v1';

// Template URL - Google Drive direct download link (use usercontent subdomain to avoid redirects)
export const TIC_TEMPLATE_URL = 'https://drive.usercontent.google.com/download?id=1iZtKECDEQJHlhH4CRT2Ss7qDWQAYEbpO&export=download';

export interface PdfFormField {
  FieldName: string;
  Type: string;
  PageIndex: number;
  Left: number;
  Top: number;
  Width: number;
  Height: number;
  Value?: string;
  // Additional properties that pdf.co might return for radio buttons
  Options?: string[];
  ExportValues?: string[];
  SelectedIndex?: number;
}

export interface FieldValue {
  fieldName: string;
  text?: string;
  pages?: string;
  check?: boolean;
  // For radio buttons: set the choice value (e.g., "Choice1" for YES, "Choice2" for NO)
  radioValue?: string;
}

interface PdfCoFieldsResponse {
  error: boolean;
  errorMessage?: string;
  status: number;
  info: {
    FieldsInfo?: {
      Fields?: PdfFormField[];
    };
    PageCount?: number;
    EncryptionInfo?: object;
  };
  name: string;
  remainingCredits: number;
}

interface PdfCoFillResponse {
  error: boolean;
  errorMessage?: string;
  status: number;
  url: string;
  name: string;
  remainingCredits: number;
}

/**
 * Check if pdf.co API key is configured
 */
export function isPdfCoConfigured(): boolean {
  return !!PDFCO_API_KEY && PDFCO_API_KEY !== 'your_api_key_here';
}

/**
 * Get all form field names from a PDF using pdf.co API
 *
 * @param pdfUrl - Public URL to the PDF template
 * @returns Array of form fields with their names and positions
 */
export async function getFormFields(pdfUrl: string): Promise<PdfFormField[]> {
  if (!isPdfCoConfigured()) {
    throw new Error('VITE_PDFCO_API_KEY not configured in .env file');
  }

  const response = await fetch(`${BASE_URL}/pdf/info/fields`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': PDFCO_API_KEY,
    },
    body: JSON.stringify({
      url: pdfUrl,
    }),
  });

  if (!response.ok) {
    throw new Error(`pdf.co API error: ${response.status} ${response.statusText}`);
  }

  const data: PdfCoFieldsResponse = await response.json();

  if (data.error) {
    throw new Error(`pdf.co error: ${data.errorMessage}`);
  }

  const fields = data.info?.FieldsInfo?.Fields || [];

  console.log(`pdf.co: Found ${fields.length} form fields, ${data.remainingCredits} API credits remaining`);

  return fields;
}

/**
 * Fill a PDF form using pdf.co API
 *
 * @param pdfUrl - Public URL to the PDF template
 * @param fields - Array of field values to fill
 * @returns Blob of the filled PDF
 */
export async function fillPdfForm(pdfUrl: string, fields: FieldValue[]): Promise<Blob> {
  if (!isPdfCoConfigured()) {
    throw new Error('VITE_PDFCO_API_KEY not configured in .env file');
  }

  // Separate text fields from radio/checkbox fields
  const textFields: { fieldName: string; text: string; pages: string }[] = [];
  const radioFields: { fieldName: string; fieldValue: string }[] = [];

  fields.forEach(f => {
    if (f.radioValue) {
      // Radio button - use fieldValue property for pdf.co filler
      radioFields.push({
        fieldName: f.fieldName,
        fieldValue: f.radioValue,
      });
    } else {
      // Regular text field
      textFields.push({
        fieldName: f.fieldName,
        text: f.text || '',
        pages: f.pages || '0-',
      });
    }
  });

  console.log(`pdf.co: Filling ${textFields.length} text fields and ${radioFields.length} radio fields`);

  // First, fill text fields using /pdf/edit/add
  let currentUrl = pdfUrl;

  if (textFields.length > 0) {
    const textResponse = await fetch(`${BASE_URL}/pdf/edit/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': PDFCO_API_KEY,
      },
      body: JSON.stringify({
        url: currentUrl,
        fields: textFields,
        async: false,
      }),
    });

    if (!textResponse.ok) {
      throw new Error(`pdf.co API error: ${textResponse.status} ${textResponse.statusText}`);
    }

    const textData: PdfCoFillResponse = await textResponse.json();

    if (textData.error) {
      throw new Error(`pdf.co error: ${textData.errorMessage}`);
    }

    currentUrl = textData.url;
    console.log(`pdf.co: Text fields filled, ${textData.remainingCredits} credits remaining`);
  }

  // Then, fill radio buttons using /pdf/filler (dedicated form filler)
  if (radioFields.length > 0) {
    const radioResponse = await fetch(`${BASE_URL}/pdf/edit/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': PDFCO_API_KEY,
      },
      body: JSON.stringify({
        url: currentUrl,
        fields: radioFields.map(f => ({
          fieldName: f.fieldName,
          text: f.fieldValue, // Try text property with the choice value
          pages: '0-',
        })),
        async: false,
      }),
    });

    if (!radioResponse.ok) {
      throw new Error(`pdf.co API error (radio): ${radioResponse.status} ${radioResponse.statusText}`);
    }

    const radioData: PdfCoFillResponse = await radioResponse.json();

    if (radioData.error) {
      console.warn(`pdf.co radio field warning: ${radioData.errorMessage}`);
      // Don't throw - continue with text-filled PDF
    } else {
      currentUrl = radioData.url;
      console.log(`pdf.co: Radio fields filled, ${radioData.remainingCredits} credits remaining`);
    }
  }

  // Download the filled PDF
  const pdfResponse = await fetch(currentUrl);
  if (!pdfResponse.ok) {
    throw new Error('Failed to download filled PDF from pdf.co');
  }

  return pdfResponse.blob();
}

/**
 * Upload a local PDF file to pdf.co and get a temporary URL
 *
 * @param file - File or Blob to upload
 * @returns Temporary URL that can be used with other pdf.co endpoints
 */
export async function uploadPdf(file: File | Blob): Promise<string> {
  if (!isPdfCoConfigured()) {
    throw new Error('VITE_PDFCO_API_KEY not configured in .env file');
  }

  // First, get a presigned upload URL
  const presignedResponse = await fetch(`${BASE_URL}/file/upload/get-presigned-url`, {
    method: 'GET',
    headers: {
      'x-api-key': PDFCO_API_KEY,
    },
  });

  if (!presignedResponse.ok) {
    throw new Error('Failed to get presigned URL from pdf.co');
  }

  const presignedData = await presignedResponse.json();

  if (presignedData.error) {
    throw new Error(`pdf.co error: ${presignedData.errorMessage}`);
  }

  // Upload the file
  const uploadResponse = await fetch(presignedData.presignedUrl, {
    method: 'PUT',
    body: file,
    headers: {
      'Content-Type': 'application/pdf',
    },
  });

  if (!uploadResponse.ok) {
    throw new Error('Failed to upload PDF to pdf.co');
  }

  return presignedData.url;
}

/**
 * Get PDF info including page count
 */
export async function getPdfInfo(pdfUrl: string): Promise<{
  pageCount: number;
  fields: PdfFormField[];
}> {
  const fields = await getFormFields(pdfUrl);

  // Extract page count from fields or default to 1
  const maxPage = fields.reduce((max, f) => Math.max(max, f.PageIndex), 0);

  return {
    pageCount: maxPage + 1,
    fields,
  };
}

// ============================================================
// Text Annotation API (for flat PDFs without form fields)
// ============================================================

export interface TextAnnotation {
  text: string;
  x: number;
  y: number;
  page?: number; // 0-indexed, default 0
  fontSize?: number;
  fontName?: string;
  color?: string; // hex color like "000000"
}

interface PdfCoAddTextResponse {
  error: boolean;
  errorMessage?: string;
  status: number;
  url: string;
  name: string;
  remainingCredits: number;
}

/**
 * Add text annotations to a PDF at specific coordinates
 * This works for flat PDFs that don't have form fields
 *
 * @param pdfUrl - Public URL to the PDF template
 * @param annotations - Array of text annotations with coordinates
 * @returns Blob of the annotated PDF
 */
export async function addTextToPdf(pdfUrl: string, annotations: TextAnnotation[]): Promise<Blob> {
  if (!isPdfCoConfigured()) {
    throw new Error('VITE_PDFCO_API_KEY not configured in .env file');
  }

  // Convert annotations to pdf.co format
  // pdf.co uses a different coordinate system - Y from top of page
  // Our coordinates are from bottom (PDF standard), so we need to convert
  const PAGE_HEIGHT = 792; // Letter size height in points

  const pdfCoAnnotations = annotations.map(a => ({
    text: a.text,
    x: a.x,
    y: PAGE_HEIGHT - a.y, // Convert from bottom-origin to top-origin
    pages: String(a.page ?? 0),
    size: a.fontSize ?? 9,
    fontName: a.fontName ?? 'Helvetica',
    color: a.color ?? '000000',
  }));

  const response = await fetch(`${BASE_URL}/pdf/edit/add`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': PDFCO_API_KEY,
    },
    body: JSON.stringify({
      url: pdfUrl,
      annotations: pdfCoAnnotations,
      async: false,
    }),
  });

  if (!response.ok) {
    throw new Error(`pdf.co API error: ${response.status} ${response.statusText}`);
  }

  const data: PdfCoAddTextResponse = await response.json();

  if (data.error) {
    throw new Error(`pdf.co error: ${data.errorMessage}`);
  }

  console.log(`pdf.co: Added ${annotations.length} text annotations, ${data.remainingCredits} API credits remaining`);

  // Download the annotated PDF
  const pdfResponse = await fetch(data.url);
  if (!pdfResponse.ok) {
    throw new Error('Failed to download annotated PDF from pdf.co');
  }

  return pdfResponse.blob();
}
