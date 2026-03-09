// PDF Utilities for template filling using pdf-lib
// Provides common functions for loading, filling, and saving PDF templates

import { PDFDocument, PDFForm, PDFTextField, PDFCheckBox, rgb } from 'pdf-lib';

export interface FieldInfo {
  name: string;
  type: 'text' | 'checkbox' | 'dropdown' | 'unknown';
}

/**
 * Load a PDF template from a URL path
 * Works in both browser (fetch) and Node.js (fs) environments
 */
export async function loadPdfTemplate(templatePath: string): Promise<PDFDocument> {
  let templateBytes: ArrayBuffer;

  // Check if running in Node.js
  if (typeof window === 'undefined' && typeof process !== 'undefined') {
    // Node.js environment - use fs
    const fs = await import('fs');
    const path = await import('path');

    // Convert web path to file system path
    // /forms/file.pdf -> public/forms/file.pdf (relative to project root)
    let filePath = templatePath;
    if (filePath.startsWith('/')) {
      // Find project root by looking for package.json
      let currentDir = process.cwd();
      const publicPath = path.default.join(currentDir, 'public', filePath.slice(1));
      filePath = publicPath;
    }

    if (!fs.existsSync(filePath)) {
      throw new Error(`PDF template not found: ${filePath}`);
    }

    const buffer = fs.readFileSync(filePath);
    templateBytes = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
  } else {
    // Browser environment - use fetch
    const response = await fetch(templatePath);
    if (!response.ok) {
      throw new Error(`Failed to load PDF template: ${templatePath}`);
    }
    templateBytes = await response.arrayBuffer();
  }

  return PDFDocument.load(templateBytes);
}

/**
 * Get all field names and types from a PDF form
 * Useful for debugging and discovering field names in templates
 */
export function getFormFields(pdfDoc: PDFDocument): FieldInfo[] {
  const form = pdfDoc.getForm();
  const fields = form.getFields();

  return fields.map(field => {
    const name = field.getName();
    let type: FieldInfo['type'] = 'unknown';

    try {
      form.getTextField(name);
      type = 'text';
    } catch {
      try {
        form.getCheckBox(name);
        type = 'checkbox';
      } catch {
        try {
          form.getDropdown(name);
          type = 'dropdown';
        } catch {
          type = 'unknown';
        }
      }
    }

    return { name, type };
  });
}

/**
 * Safely set a text field value (ignores if field doesn't exist)
 */
export function safeSetTextField(form: PDFForm, fieldName: string, value: string): boolean {
  try {
    const field = form.getTextField(fieldName);
    field.setText(value);
    return true;
  } catch {
    // Field doesn't exist or is not a text field
    return false;
  }
}

/**
 * Safely check a checkbox (ignores if field doesn't exist)
 */
export function safeCheckBox(form: PDFForm, fieldName: string, checked: boolean = true): boolean {
  try {
    const field = form.getCheckBox(fieldName);
    if (checked) {
      field.check();
    } else {
      field.uncheck();
    }
    return true;
  } catch {
    // Field doesn't exist or is not a checkbox
    return false;
  }
}

/**
 * Safely set a dropdown value (ignores if field doesn't exist)
 */
export function safeSetDropdown(form: PDFForm, fieldName: string, value: string): boolean {
  try {
    const field = form.getDropdown(fieldName);
    field.select(value);
    return true;
  } catch {
    // Field doesn't exist or is not a dropdown
    return false;
  }
}

/**
 * Try multiple field name variations for a text field
 */
export function trySetTextFieldVariations(form: PDFForm, variations: string[], value: string): boolean {
  for (const fieldName of variations) {
    if (safeSetTextField(form, fieldName, value)) {
      return true;
    }
  }
  return false;
}

/**
 * Try multiple field name variations for a checkbox
 */
export function tryCheckBoxVariations(form: PDFForm, variations: string[], checked: boolean = true): boolean {
  for (const fieldName of variations) {
    if (safeCheckBox(form, fieldName, checked)) {
      return true;
    }
  }
  return false;
}

/**
 * Save a PDF document as a Blob
 */
export async function savePdfAsBlob(pdfDoc: PDFDocument): Promise<Blob> {
  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

/**
 * Flatten a form (make fields non-editable)
 */
export function flattenForm(pdfDoc: PDFDocument): void {
  const form = pdfDoc.getForm();
  form.flatten();
}

/**
 * Add a text annotation directly on the page (for when form fields don't exist)
 */
export async function addTextOverlay(
  pdfDoc: PDFDocument,
  pageIndex: number,
  x: number,
  y: number,
  text: string,
  fontSize: number = 10
): Promise<void> {
  const pages = pdfDoc.getPages();
  if (pageIndex >= pages.length) {
    throw new Error(`Page index ${pageIndex} out of bounds`);
  }

  const page = pages[pageIndex];
  page.drawText(text, {
    x,
    y,
    size: fontSize,
    color: rgb(0, 0, 0),
  });
}

/**
 * Log all form fields for debugging
 */
export function debugLogFormFields(pdfDoc: PDFDocument): void {
  const fields = getFormFields(pdfDoc);
  console.log('PDF Form Fields:');
  fields.forEach(field => {
    console.log(`  ${field.name} (${field.type})`);
  });
}

/**
 * Format currency value
 */
export function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Format date to MM/DD/YYYY
 */
export function formatDate(dateStr: string): string {
  // Handle various input formats
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) {
    return dateStr; // Return as-is if can't parse
  }
  return `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getDate().toString().padStart(2, '0')}/${date.getFullYear()}`;
}

/**
 * Field position information for coordinate-based filling
 */
export interface FieldPosition {
  name: string;
  type: 'text' | 'checkbox' | 'dropdown' | 'unknown';
  x: number;
  y: number;
  width: number;
  height: number;
  page: number;
}

/**
 * Get form fields with their positions from a PDF document
 * Useful for understanding form structure and positioning
 */
export function getFormFieldsWithPositions(pdfDoc: PDFDocument): FieldPosition[] {
  const form = pdfDoc.getForm();
  const fields = form.getFields();
  const positions: FieldPosition[] = [];

  for (const field of fields) {
    const name = field.getName();
    let type: FieldPosition['type'] = 'unknown';

    try {
      form.getTextField(name);
      type = 'text';
    } catch {
      try {
        form.getCheckBox(name);
        type = 'checkbox';
      } catch {
        try {
          form.getDropdown(name);
          type = 'dropdown';
        } catch {
          type = 'unknown';
        }
      }
    }

    // Get widget annotations to find positions
    const widgets = field.acroField.getWidgets();
    for (let i = 0; i < widgets.length; i++) {
      const widget = widgets[i];
      const rect = widget.getRectangle();

      // Find which page this widget is on
      const pages = pdfDoc.getPages();
      let pageIndex = 0;
      for (let p = 0; p < pages.length; p++) {
        const pageRef = pages[p].ref;
        const widgetPage = widget.P();
        if (widgetPage && pageRef.toString() === widgetPage.toString()) {
          pageIndex = p;
          break;
        }
      }

      positions.push({
        name,
        type,
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        page: pageIndex,
      });
    }
  }

  return positions;
}

/**
 * Diagnose a PDF template to understand its structure
 * Logs detailed information about form fields and page dimensions
 */
export async function diagnosePdfTemplate(templatePath: string): Promise<{
  hasFormFields: boolean;
  fields: FieldPosition[];
  pages: Array<{ width: number; height: number }>;
}> {
  const pdfDoc = await loadPdfTemplate(templatePath);
  const fields = getFormFieldsWithPositions(pdfDoc);
  const pages = pdfDoc.getPages().map(page => {
    const { width, height } = page.getSize();
    return { width, height };
  });

  console.log(`\n=== PDF Diagnosis: ${templatePath} ===`);
  console.log(`Pages: ${pages.length}`);
  pages.forEach((p, i) => {
    console.log(`  Page ${i + 1}: ${p.width} x ${p.height} points`);
  });

  if (fields.length === 0) {
    console.log('Form Fields: NONE (flat PDF - no AcroForm fields)');
    console.log('Strategy: Use coordinate-based text overlay');
  } else {
    console.log(`Form Fields: ${fields.length} found`);
    fields.forEach(f => {
      console.log(`  - ${f.name} (${f.type}) at page ${f.page + 1}: x=${f.x.toFixed(1)}, y=${f.y.toFixed(1)}, w=${f.width.toFixed(1)}, h=${f.height.toFixed(1)}`);
    });
    console.log('Strategy: Fill form fields using pdf-lib form API');
  }

  return {
    hasFormFields: fields.length > 0,
    fields,
    pages,
  };
}

/**
 * Run diagnostics on all PDF templates
 */
export async function diagnoseAllTemplates(): Promise<void> {
  const templates = [
    '/forms/Tenant-Income-Certification-rev-9-2024 (1).pdf',
    '/forms/Gift-Income-Verification-2024.pdf',
    '/forms/Household-Eligibilty-Questionnaire-2024.pdf',
    '/forms/Under-5000-Asset-Certification.pdf',
  ];

  console.log('\n========================================');
  console.log('PDF Template Diagnostics');
  console.log('========================================');

  for (const template of templates) {
    try {
      await diagnosePdfTemplate(template);
    } catch (error) {
      console.log(`\n=== PDF Diagnosis: ${template} ===`);
      console.log(`ERROR: Failed to load template - ${error}`);
    }
  }

  console.log('\n========================================');
  console.log('Diagnostics Complete');
  console.log('========================================\n');
}
