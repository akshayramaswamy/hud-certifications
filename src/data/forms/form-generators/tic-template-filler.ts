// TIC (Tenant Income Certification) Template Filler
// Uses pdf-lib for local filling OR pdf.co API for reliable cloud-based filling

import { PDFDocument, PDFForm, rgb, StandardFonts } from 'pdf-lib';
import { HouseholdData } from '../form-types';
import {
  loadPdfTemplate,
  savePdfAsBlob,
  formatCurrency,
  getFormFields,
  safeSetTextField,
  safeCheckBox,
  getFormFieldsWithPositions
} from '../pdf-utils';
import { TIC_COORDINATES, getCoordinate } from '../field-coordinates';

// NOTE: pdfco imports are done dynamically to avoid import.meta.env issues in Node.js
// The types are defined here for TypeScript
type TextAnnotation = {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  page: number;
};

type FieldValue = {
  fieldName: string;
  text?: string;
  pages?: string;
  check?: boolean;
  radioValue?: string;
};

type PdfFormField = {
  FieldName: string;
  Type: string;
  PageIndex: number;
  Left: number;
  Top: number;
  Width: number;
  Height: number;
  Value?: string;
  Options?: string[];
  ExportValues?: string[];
  SelectedIndex?: number;
};

const TEMPLATE_PATH = '/forms/Tenant-Income-Certification-rev-9-2024 (1) (1).pdf';

// Fallback field name patterns - only used if exact mapping not available
const FIELD_PATTERNS = {
  propertyName: ['PropertyName', 'Property Name', 'property_name', 'Text1', 'PropertyNameText'],
  unitNumber: ['UnitNumber', 'Unit Number', 'unit_number', 'Text2', 'UnitNo'],
  address: ['Address', 'PropertyAddress', 'Street', 'Text3'],
  city: ['City', 'PropertyCity', 'Text4'],
  state: ['State', 'PropertyState', 'Text5'],
  zip: ['Zip', 'ZIP', 'ZipCode', 'Text6'],
  effectiveDate: ['EffectiveDate', 'Effective Date', 'Date', 'CertDate'],
  recertification: ['Recertification', 'Annual', 'AnnualRecert', 'Check1'],
  initial: ['Initial', 'MoveIn', 'InitialCert', 'Check2'],
};

export async function fillTICTemplate(data: HouseholdData): Promise<Blob> {
  let pdfDoc: PDFDocument;

  try {
    pdfDoc = await loadPdfTemplate(TEMPLATE_PATH);
  } catch (error) {
    // If template loading fails, generate from scratch as fallback
    console.warn('Failed to load TIC template, generating from scratch:', error);
    const { generateTICForm } = await import('./tic-generator');
    return generateTICForm(data);
  }

  const form = pdfDoc.getForm();
  const pages = pdfDoc.getPages();
  const firstPage = pages[0];
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Check if this PDF has form fields
  const fieldsFound = getFormFields(pdfDoc);
  const hasFormFields = fieldsFound.length > 0;

  if (hasFormFields) {
    // Strategy A: Fill using form fields
    console.log('TIC template has form fields, using form fill strategy');
    fillFormFields(form, data);
    // Flatten the form to prevent editing
    form.flatten();
  } else {
    // Strategy B: Flat PDF - use coordinate-based text overlay
    console.log('TIC template is flat, using coordinate overlay strategy');
    fillWithCoordinates(firstPage, font, data);
  }

  return savePdfAsBlob(pdfDoc);
}

/**
 * Fill form fields if the PDF has them
 * Uses discovered field mapping from TIC_PDFCO_FIELDS
 */
function fillFormFields(form: PDFForm, data: HouseholdData): void {
  console.log('Filling TIC form using discovered field names (pdf-lib)');
  fillWithDiscoveredFields(form, data);
}

/**
 * Fill form using discovered field names from TIC_PDFCO_FIELDS
 */
function fillWithDiscoveredFields(form: PDFForm, data: HouseholdData): void {
  const mapping = TIC_PDFCO_FIELDS;

  // Part I - Header fields
  if (mapping.effectiveDate) safeSetTextField(form, mapping.effectiveDate, data.effectiveDate);
  if (mapping.moveInDate) safeSetTextField(form, mapping.moveInDate, data.effectiveDate);
  if (mapping.propertyName) safeSetTextField(form, mapping.propertyName, data.propertyName);
  if (mapping.address) safeSetTextField(form, mapping.address, data.address);
  if (mapping.unitNumber) safeSetTextField(form, mapping.unitNumber, data.unitNumber);
  if (mapping.bedrooms) safeSetTextField(form, mapping.bedrooms, '2');
  if (mapping.county) safeSetTextField(form, mapping.county, 'Philadelphia');
  if (mapping.city) safeSetTextField(form, mapping.city, data.city);
  if (mapping.state) safeSetTextField(form, mapping.state, data.state);
  if (mapping.zip) safeSetTextField(form, mapping.zip, data.zip);

  // Certification type checkboxes
  const isAnnual = data.certificationType === 'Annual Recertification';
  const isInitial = data.certificationType === 'Initial Certification';

  if (isAnnual && mapping.checkRecert) {
    safeCheckBox(form, mapping.checkRecert, true);
  } else if (isInitial && mapping.checkInitial) {
    safeCheckBox(form, mapping.checkInitial, true);
  }

  // Part II - Household Composition
  data.members.forEach((member, index) => {
    if (index >= mapping.members.length) return;
    const memberFields = mapping.members[index];
    if (!memberFields.lastName) return;

    // Split name into first and last
    const nameParts = member.name.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

    if (memberFields.lastName) safeSetTextField(form, memberFields.lastName, lastName || firstName);
    if (memberFields.firstName) safeSetTextField(form, memberFields.firstName, lastName ? firstName : '');
    if (memberFields.dob) safeSetTextField(form, memberFields.dob, member.dateOfBirth);
    if (memberFields.ssn) safeSetTextField(form, memberFields.ssn, member.ssnLast4);

    // Relationship
    if (memberFields.relationship) {
      const rel = index === 0 ? 'HEAD' : (member.relationship || member.role);
      safeSetTextField(form, memberFields.relationship, rel);
    }

    // Age
    if (memberFields.age) {
      const birthDate = parseDateString(member.dateOfBirth);
      if (birthDate) {
        const age = calculateAge(birthDate);
        safeSetTextField(form, memberFields.age, String(age));
      }
    }
  });

  // Part III - Income
  const memberIncomes = calculateMemberIncomeBreakdown(data);

  data.members.forEach((member, index) => {
    if (index >= 7) return;
    const income = memberIncomes[member.id];
    if (!income) return;

    // Check if we have mappings for this row
    const memberNumField = mapping.income.memberNumber[index];
    if (!memberNumField) return;

    safeSetTextField(form, memberNumField, String(index + 1));

    if (income.employment > 0 && mapping.income.employment[index]) {
      safeSetTextField(form, mapping.income.employment[index]!, formatCurrency(income.employment));
    }
    if (income.ssPensions > 0 && mapping.income.ssPensions[index]) {
      safeSetTextField(form, mapping.income.ssPensions[index]!, formatCurrency(income.ssPensions));
    }
    if (income.other > 0 && mapping.income.other[index]) {
      safeSetTextField(form, mapping.income.other[index]!, formatCurrency(income.other));
    }

    const memberTotal = income.employment + income.ssPensions + income.publicAssist + income.other;
    if (memberTotal > 0 && mapping.income.memberTotal[index]) {
      safeSetTextField(form, mapping.income.memberTotal[index]!, formatCurrency(memberTotal));
    }
  });

  // Total income
  if (mapping.income.totals.totalIncome) {
    safeSetTextField(form, mapping.income.totals.totalIncome, formatCurrency(data.totalAnnualIncome));
  }

  // Part IV - Assets
  if (data.totalAssetValue < 5000 && mapping.assets.underFiveThousandYes) {
    safeCheckBox(form, mapping.assets.underFiveThousandYes, true);
  } else if (mapping.assets.underFiveThousandNo) {
    safeCheckBox(form, mapping.assets.underFiveThousandNo, true);
  }

  data.assets.forEach((asset, index) => {
    if (index >= mapping.assets.rows.length) return;
    const assetFields = mapping.assets.rows[index];
    if (!assetFields.memberName) return;

    safeSetTextField(form, assetFields.memberName, asset.memberName);
    if (assetFields.assetType) safeSetTextField(form, assetFields.assetType, capitalizeAssetType(asset.type));
    if (assetFields.institution) safeSetTextField(form, assetFields.institution, asset.institution);
    if (assetFields.cashValue) safeSetTextField(form, assetFields.cashValue, formatCurrency(asset.currentValue));
    if (asset.annualIncome && assetFields.annualIncome) {
      safeSetTextField(form, assetFields.annualIncome, formatCurrency(asset.annualIncome));
    }
  });

  if (mapping.assets.totalCashValue) {
    safeSetTextField(form, mapping.assets.totalCashValue, formatCurrency(data.totalAssetValue));
  }

  // Part VI - Rent
  if (mapping.rent.tenantPaid) safeSetTextField(form, mapping.rent.tenantPaid, formatCurrency(data.tenantRent));
  if (mapping.rent.utilityAllowance) safeSetTextField(form, mapping.rent.utilityAllowance, formatCurrency(data.utilityAllowance));
  const grossRent = data.tenantRent + data.utilityAllowance;
  if (mapping.rent.grossRent) safeSetTextField(form, mapping.rent.grossRent, formatCurrency(grossRent));
  if (mapping.rent.totalRent) safeSetTextField(form, mapping.rent.totalRent, formatCurrency(data.totalTenantPayment));
}
function getDataValue(data: HouseholdData, key: string): string {
  switch (key) {
    case 'propertyName': return data.propertyName;
    case 'unitNumber': return data.unitNumber;
    case 'address': return data.address;
    case 'city': return data.city;
    case 'state': return data.state;
    case 'zip': return data.zip;
    case 'effectiveDate': return data.effectiveDate;
    default: return '';
  }
}

/**
 * Fill a flat PDF using measured coordinates
 * Only places data in blank field areas - does NOT draw labels, headers, or boxes
 */
function fillWithCoordinates(page: any, font: any, data: HouseholdData): void {
  const coords = TIC_COORDINATES;
  const color = rgb(0, 0, 0);

  // Helper to draw text at a coordinate position
  const drawAt = (fieldName: string, text: string) => {
    const coord = getCoordinate(coords, fieldName);
    if (text && text.trim()) {
      page.drawText(text, {
        x: coord.x,
        y: coord.y,
        size: coord.fontSize || 11,
        font: font,
        color: color,
      });
    }
  };

  // Part I - Property Information (data only)
  drawAt('effectiveDate', data.effectiveDate);
  drawAt('propertyName', data.propertyName);
  drawAt('unitNumber', data.unitNumber);
  drawAt('address', data.address);
  drawAt('cityStateZip', `${data.city}, ${data.state} ${data.zip}`);
  drawAt('incomeLimit', `${data.amiLevel}%`);

  // Certification type - draw X in appropriate checkbox area
  const isAnnual = data.certificationType === 'Annual Recertification';
  const isInitial = data.certificationType === 'Initial Certification';
  if (isInitial) {
    drawAt('certInitial', 'X');
  } else if (isAnnual) {
    drawAt('certRecert', 'X');
  }

  // Part II - Household Composition (data rows only)
  data.members.forEach((member, index) => {
    if (index >= 6) return; // Max 6 members on form
    const rowNum = index + 1;

    drawAt(`member${rowNum}_name`, member.name);
    drawAt(`member${rowNum}_relationship`, member.role === 'Head' ? 'Self' : member.relationship || member.role);
    drawAt(`member${rowNum}_dob`, member.dateOfBirth);
    drawAt(`member${rowNum}_ftStudent`, 'N'); // Default to No (not tracked in current data model)
    drawAt(`member${rowNum}_ssn`, member.ssnLast4);
  });

  // Part III - Income (calculate by member)
  const memberIncomes: Record<string, { wages: number; ss: number; other: number }> = {};
  data.members.forEach(member => {
    memberIncomes[member.id] = { wages: 0, ss: 0, other: 0 };
  });

  data.incomeSources.forEach(source => {
    if (!memberIncomes[source.memberId]) return;
    if (source.type === 'employment') {
      memberIncomes[source.memberId].wages += source.annualAmount;
    } else if (source.type === 'social-security' || source.type === 'pension') {
      memberIncomes[source.memberId].ss += source.annualAmount;
    } else {
      memberIncomes[source.memberId].other += source.annualAmount;
    }
  });

  // Draw income rows
  data.members.forEach((member, index) => {
    if (index >= 2) return; // Form typically shows first 2 members' income breakdown
    const rowNum = index + 1;
    const income = memberIncomes[member.id];
    const total = income.wages + income.ss + income.other;

    if (income.wages > 0) drawAt(`income${rowNum}_employment`, formatCurrency(income.wages));
    if (income.ss > 0) drawAt(`income${rowNum}_ss`, formatCurrency(income.ss));
    if (income.other > 0) drawAt(`income${rowNum}_other`, formatCurrency(income.other));
    if (total > 0) drawAt(`income${rowNum}_total`, formatCurrency(total));
  });

  // Total income
  drawAt('totalIncome', formatCurrency(data.totalAnnualIncome));

  // Part IV - Assets
  drawAt('totalAssets', formatCurrency(data.totalAssetValue));

  // Imputed asset income (if assets >= 5000, impute at passbook rate ~0.06%)
  if (data.totalAssetValue >= 5000) {
    const imputed = data.totalAssetValue * 0.0006;
    drawAt('assetImputed', formatCurrency(imputed));
  }

  // Part V - Rent
  drawAt('tenantPaidRent', formatCurrency(data.tenantRent));
  drawAt('utilityAllowance', formatCurrency(data.utilityAllowance));
  drawAt('totalTenantPayment', formatCurrency(data.totalTenantPayment));
}

// ============================================================
// pdf.co API-based TIC Form Filling
// Uses form field filling for fillable PDFs
// ============================================================

// Field mapping for the TIC PDF (discovered via pdf-lib)
// Field names are auto-generated: text_XXX, checkbox_XXX
// Mapped based on Y-position (higher Y = higher on page in PDF coords)
const TIC_PDFCO_FIELDS = {
  // Part I - Development Data (Header) - Y > 670
  // checkbox_1qfgk at y=743 - Initial Certification checkbox
  checkInitial: 'checkbox_1qfgk',
  // checkbox_51xazb at y=701 - likely Recertification checkbox
  checkRecert: 'checkbox_51xazb',
  // checkbox_49axb at y=675 - likely Other checkbox
  checkOther: 'checkbox_49axb',
  // checkbox_50rel at y=674 - likely Correction checkbox
  checkCorrection: 'checkbox_50rel',

  // text_45rjba at y=728, x=250 - Effective Date
  effectiveDate: 'text_45rjba',
  // text_48bzmb at y=719, x=488 - Move-In Date
  moveInDate: 'text_48bzmb',
  // text_2rkum at y=700, x=104 (wide field w=153) - Property Name
  propertyName: 'text_2rkum',
  // text_46iceb at y=695, x=250 - County
  county: 'text_46iceb',
  // text_20wvng at y=700, x=292 - BIN Number
  binNumber: 'text_20wvng',
  // text_47avhs at y=675, x=251 - Address
  address: 'text_47avhs',
  // text_23xcmx at y=700, x=370 - Unit Number
  unitNumber: 'text_23xcmx',
  // text_24gckt at y=699, x=475 - Bedrooms
  bedrooms: 'text_24gckt',
  // text_21ryma at y=688, x=375 - Additional field
  city: 'text_21ryma',
  // text_19yxpw at y=687, x=109 - Additional field
  state: 'text_19yxpw',
  // text_25fqkl at y=687, x=528 - Zip
  zip: 'text_25fqkl',
  // text_18ftgt at y=677, x=137 - Additional header field
  headerField1: 'text_18ftgt',
  // text_22hbwl at y=674, x=367 - Additional header field
  headerField2: 'text_22hbwl',
  // text_26kmvt at y=673, x=528 - Additional header field
  headerField3: 'text_26kmvt',

  // Part II - Household Composition - Y ~614-597 (2 member rows visible on page 1)
  // Row 1: text_3lbda (lastName), text_4debn (firstName), text_7upup (relationship),
  //        text_9gktk (DOB), text_11mvxl (age/ftStudent), text_56dvze (SSN)
  // Row 2: text_5pktv (lastName), text_6mjbo (firstName), text_8gzdh (relationship),
  //        text_10mdlk (DOB), text_12bugx (age/ftStudent), text_57hkfr (SSN)
  members: [
    { lastName: 'text_3lbda', firstName: 'text_4debn', relationship: 'text_7upup', dob: 'text_9gktk', age: 'text_11mvxl', ftStudent: undefined, ssn: 'text_56dvze', race: undefined, ethnic: undefined, disabled: undefined },
    { lastName: 'text_5pktv', firstName: 'text_6mjbo', relationship: 'text_8gzdh', dob: 'text_10mdlk', age: 'text_12bugx', ftStudent: undefined, ssn: 'text_57hkfr', race: undefined, ethnic: undefined, disabled: undefined },
    // Additional member rows (fields would be on subsequent pages if they exist)
    { lastName: undefined, firstName: undefined, relationship: undefined, dob: undefined, age: undefined, ftStudent: undefined, ssn: undefined, race: undefined, ethnic: undefined, disabled: undefined },
    { lastName: undefined, firstName: undefined, relationship: undefined, dob: undefined, age: undefined, ftStudent: undefined, ssn: undefined, race: undefined, ethnic: undefined, disabled: undefined },
    { lastName: undefined, firstName: undefined, relationship: undefined, dob: undefined, age: undefined, ftStudent: undefined, ssn: undefined, race: undefined, ethnic: undefined, disabled: undefined },
    { lastName: undefined, firstName: undefined, relationship: undefined, dob: undefined, age: undefined, ftStudent: undefined, ssn: undefined, race: undefined, ethnic: undefined, disabled: undefined },
    { lastName: undefined, firstName: undefined, relationship: undefined, dob: undefined, age: undefined, ftStudent: undefined, ssn: undefined, race: undefined, ethnic: undefined, disabled: undefined },
  ],

  // Part III - Annual Income - Y ~480-464
  // text_52oetx at y=626 - Income section header/total area
  // text_55dyvl at y=625 - Income section header/total area
  // text_53tpzx at y=609 - Income section
  // text_54uzig at y=570 - Income section
  // text_58opcf at y=538 - Income section
  // checkbox_59biqm at y=519 - Income section checkbox
  //
  // Income rows at y=480-464:
  // Row 1: text_14fcoo (MbrNum), text_13ukds (ColA), text_15wkbf (ColB), text_16jsno (ColC/D), text_17qetm (Total)
  // Row 2: text_28zmhp (MbrNum), text_29fmbv (ColA), text_30lbma (ColB), text_31tglp (ColC/D), text_32pqee (Total)
  income: {
    // Income header fields
    incomeHeader1: 'text_52oetx',
    incomeHeader2: 'text_55dyvl',
    incomeHeader3: 'text_53tpzx',
    incomeHeader4: 'text_54uzig',
    incomeHeader5: 'text_58opcf',
    incomeCheckbox: 'checkbox_59biqm',

    // Row fields - mapped by position
    memberNumber: ['text_14fcoo', 'text_28zmhp', undefined, undefined, undefined, undefined, undefined],
    employment: ['text_13ukds', 'text_29fmbv', undefined, undefined, undefined, undefined, undefined],
    ssPensions: ['text_15wkbf', 'text_30lbma', undefined, undefined, undefined, undefined, undefined],
    publicAssist: [undefined, undefined, undefined, undefined, undefined, undefined, undefined], // May not have separate column
    other: ['text_16jsno', 'text_31tglp', undefined, undefined, undefined, undefined, undefined],
    memberTotal: ['text_17qetm', 'text_32pqee', undefined, undefined, undefined, undefined, undefined],

    // Totals row - text_27pbha at y=414
    totals: {
      employment: undefined,
      ssPensions: undefined,
      publicAssist: undefined,
      other: undefined,
      totalIncome: 'text_27pbha', // Total income at y=414
    },
  },

  // Part IV - Income from Assets - Y ~414-338
  // text_33zvah at y=399 - Asset section
  // checkbox_60tnmh at y=390, checkbox_61sjt at y=389 - Asset checkboxes (Under $5000?)
  // text_38ycwl at y=338 - Asset row
  // text_34tjvg, text_35xoix, text_36ikeq, text_37zjlr at y=334-338 - Asset row fields
  assets: {
    underFiveThousandYes: 'checkbox_61sjt',
    underFiveThousandNo: 'checkbox_60tnmh',
    rows: [
      { memberName: 'text_38ycwl', assetType: 'text_34tjvg', institution: 'text_35xoix', cashValue: 'text_36ikeq', annualIncome: 'text_37zjlr' },
      { memberName: undefined, assetType: undefined, institution: undefined, cashValue: undefined, annualIncome: undefined },
      { memberName: undefined, assetType: undefined, institution: undefined, cashValue: undefined, annualIncome: undefined },
      { memberName: undefined, assetType: undefined, institution: undefined, cashValue: undefined, annualIncome: undefined },
    ],
    totalCashValue: 'text_33zvah',
    totalActualIncome: undefined,
    imputedIncome: undefined,
    totalAssetIncome: undefined,
  },

  // Part V - Determination of Income Eligibility (on later pages if present)
  eligibility: {
    totalAnnualIncome: undefined,
    incomeFromAssets: undefined,
    totalHouseholdIncome: undefined,
    householdSize: undefined,
    incomeLimit: undefined,
    householdMeetsIncome: undefined,
  },

  // Part VI - Rent - Y ~270-208
  // checkbox_62ulfj at y=294 - Rent section checkbox
  // text_39vwjp at y=268, x=323 - Tenant Paid Rent
  // text_40zdir at y=270, x=444 - Utility Allowance
  // text_41xtuz at y=270, x=530 - Other charges
  // text_42jiml at y=248, x=445 - Gross Rent or subtotal
  // text_43plyg at y=232, x=478 - Rent field
  // text_44vsol at y=208, x=479 - Total/final rent field
  rent: {
    rentCheckbox: 'checkbox_62ulfj',
    tenantPaid: 'text_39vwjp',
    utilityAllowance: 'text_40zdir',
    otherNonOptional: 'text_41xtuz',
    grossRent: 'text_42jiml',
    maxRentLimit: 'text_43plyg',
    totalRent: 'text_44vsol',
  },

  // Signatures (likely on later pages)
  signatures: {
    headOfHousehold: undefined,
    headDate: undefined,
    coHead: undefined,
    coHeadDate: undefined,
    ownerRep: undefined,
    ownerRepDate: undefined,
  },
};

/**
 * Map HouseholdData to pdf.co field values for TIC form
 */
function mapTICDataToFields(data: HouseholdData): FieldValue[] {
  const fields: FieldValue[] = [];
  const mapping = TIC_PDFCO_FIELDS;

  // Helper to add a text field (handles undefined field names)
  const addField = (fieldName: string | undefined, value: string | undefined) => {
    if (fieldName && value) {
      fields.push({ fieldName, text: value });
    }
  };

  // Helper to check a checkbox (for PDF checkboxes, use 'Yes' or 'On')
  const checkBox = (fieldName: string | undefined) => {
    if (fieldName) {
      // For PDF checkboxes, common values are 'Yes', 'On', 'True', or '1'
      fields.push({ fieldName, text: 'Yes' });
    }
  };

  // Part I - Development Data
  addField(mapping.effectiveDate, data.effectiveDate);
  addField(mapping.moveInDate, data.effectiveDate); // Use effective date as move-in for recerts
  addField(mapping.propertyName, data.propertyName);
  addField(mapping.address, data.address);
  addField(mapping.unitNumber, data.unitNumber);
  addField(mapping.bedrooms, '2'); // Default to 2BR
  addField(mapping.county, 'Philadelphia'); // Default county
  addField(mapping.city, data.city);
  addField(mapping.state, data.state);
  addField(mapping.zip, data.zip);

  // Certification type checkboxes
  const isAnnual = data.certificationType === 'Annual Recertification';
  const isInitial = data.certificationType === 'Initial Certification';

  if (isAnnual) {
    checkBox(mapping.checkRecert);
  } else if (isInitial) {
    checkBox(mapping.checkInitial);
  }

  // Part II - Household Composition
  data.members.forEach((member, index) => {
    if (index >= mapping.members.length) return;

    const memberFields = mapping.members[index];
    if (!memberFields.lastName) return; // Skip if no field mapping for this row

    // Split name into first and last
    // For "Riccardo Garcia", firstName = "Riccardo", lastName = "Garcia"
    const nameParts = member.name.split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

    addField(memberFields.lastName, lastName || firstName); // Use firstName as lastName if single word
    addField(memberFields.firstName, lastName ? firstName : '');
    addField(memberFields.dob, member.dateOfBirth);
    addField(memberFields.ssn, member.ssnLast4);

    // Relationship - first row is HEAD
    if (index === 0) {
      addField(memberFields.relationship, 'HEAD');
    } else {
      addField(memberFields.relationship, member.relationship || member.role);
    }

    // Calculate age from DOB
    const birthDate = parseDateString(member.dateOfBirth);
    if (birthDate && memberFields.age) {
      const age = calculateAge(birthDate);
      addField(memberFields.age, String(age));
    }
  });

  // Part III - Annual Income
  // Calculate income breakdown by member and category
  const memberIncomes = calculateMemberIncomeBreakdown(data);

  // Fill income rows for each member
  data.members.forEach((member, index) => {
    if (index >= 7) return; // Max 7 rows

    const income = memberIncomes[member.id];
    if (!income) return;

    // Check if we have field mappings for this row
    const hasMappings = mapping.income.memberNumber[index] ||
                        mapping.income.employment[index] ||
                        mapping.income.ssPensions[index] ||
                        mapping.income.other[index];
    if (!hasMappings) return;

    // Member number (1-based)
    addField(mapping.income.memberNumber[index], String(index + 1));

    // Column A: Employment/Wages
    if (income.employment > 0) {
      addField(mapping.income.employment[index], formatCurrency(income.employment));
    }

    // Column B: SS/Pensions
    if (income.ssPensions > 0) {
      addField(mapping.income.ssPensions[index], formatCurrency(income.ssPensions));
    }

    // Column C: Public Assistance
    if (income.publicAssist > 0 && mapping.income.publicAssist[index]) {
      addField(mapping.income.publicAssist[index], formatCurrency(income.publicAssist));
    }

    // Column D: Other Income (child support, cash gifts, etc.)
    if (income.other > 0) {
      addField(mapping.income.other[index], formatCurrency(income.other));
    }

    // Row total for this member
    const memberTotal = income.employment + income.ssPensions + income.publicAssist + income.other;
    if (memberTotal > 0) {
      addField(mapping.income.memberTotal[index], formatCurrency(memberTotal));
    }
  });

  // Total income (Row E)
  addField(mapping.income.totals.totalIncome, formatCurrency(data.totalAnnualIncome));

  // Part IV - Assets
  // Check "Under $5,000" checkbox if applicable
  if (data.totalAssetValue < 5000) {
    checkBox(mapping.assets.underFiveThousandYes);
  } else {
    checkBox(mapping.assets.underFiveThousandNo);
  }

  // Fill asset rows
  data.assets.forEach((asset, index) => {
    if (index >= mapping.assets.rows.length) return;

    const assetFields = mapping.assets.rows[index];
    if (!assetFields.memberName) return; // Skip if no field mapping

    addField(assetFields.memberName, asset.memberName);
    addField(assetFields.assetType, capitalizeAssetType(asset.type));
    addField(assetFields.institution, asset.institution);
    addField(assetFields.cashValue, formatCurrency(asset.currentValue));
    if (asset.annualIncome && assetFields.annualIncome) {
      addField(assetFields.annualIncome, formatCurrency(asset.annualIncome));
    }
  });

  // Asset totals
  addField(mapping.assets.totalCashValue, formatCurrency(data.totalAssetValue));

  // Part VI - Rent
  addField(mapping.rent.tenantPaid, formatCurrency(data.tenantRent));
  addField(mapping.rent.utilityAllowance, formatCurrency(data.utilityAllowance));
  const grossRent = data.tenantRent + data.utilityAllowance;
  addField(mapping.rent.grossRent, formatCurrency(grossRent));
  addField(mapping.rent.totalRent, formatCurrency(data.totalTenantPayment));

  console.log(`Mapped ${fields.length} fields for TIC via pdf.co`);
  return fields;
}

/**
 * Calculate income breakdown by member into TIC categories
 * Categories: Employment (A), SS/Pensions (B), Public Assistance (C), Other (D)
 */
function calculateMemberIncomeBreakdown(data: HouseholdData): Record<string, {
  employment: number;
  ssPensions: number;
  publicAssist: number;
  other: number;
}> {
  const breakdown: Record<string, { employment: number; ssPensions: number; publicAssist: number; other: number }> = {};

  // Initialize for each member
  data.members.forEach(member => {
    breakdown[member.id] = { employment: 0, ssPensions: 0, publicAssist: 0, other: 0 };
  });

  // Categorize each income source
  data.incomeSources.forEach(source => {
    if (!breakdown[source.memberId]) return;

    switch (source.type) {
      case 'employment':
        // Column A: Employment or Wages
        breakdown[source.memberId].employment += source.annualAmount;
        break;
      case 'social-security':
      case 'pension':
        // Column B: SS/Pensions
        breakdown[source.memberId].ssPensions += source.annualAmount;
        break;
      case 'child-support':
      case 'cash-gifts':
      case 'other':
      default:
        // Column D: Other Income (child support, cash gifts, etc.)
        breakdown[source.memberId].other += source.annualAmount;
        break;
    }
  });

  return breakdown;
}

/**
 * Parse date string in MM/DD/YYYY format
 */
function parseDateString(dateStr: string): Date | null {
  if (!dateStr) return null;
  const parts = dateStr.split('/');
  if (parts.length !== 3) return null;
  const month = parseInt(parts[0], 10) - 1;
  const day = parseInt(parts[1], 10);
  const year = parseInt(parts[2], 10);
  return new Date(year, month, day);
}

/**
 * Calculate age from birth date
 */
function calculateAge(birthDate: Date): number {
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

/**
 * Capitalize asset type for display
 */
function capitalizeAssetType(type: string): string {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

/**
 * Fill TIC template using pdf.co API with form field filling
 * This method uses the fillable form fields in the PDF template
 */
export async function fillTICTemplateWithPdfCo(data: HouseholdData): Promise<Blob> {
  // Dynamic import to avoid import.meta.env issues in Node.js
  const pdfco = await import('@/services/pdfco');

  if (!pdfco.isPdfCoConfigured()) {
    console.warn('pdf.co not configured, falling back to local pdf-lib');
    return fillTICTemplate(data);
  }

  console.log('Filling TIC form using pdf.co API (form fields)...');

  try {
    // First, load and upload the local PDF template to get a pdf.co URL
    console.log('Loading local PDF template...');
    const templateResponse = await fetch(TEMPLATE_PATH);
    if (!templateResponse.ok) {
      throw new Error(`Failed to load template: ${templateResponse.statusText}`);
    }
    const templateBlob = await templateResponse.blob();

    console.log('Uploading template to pdf.co...');
    const pdfCoUrl = await pdfco.uploadPdf(templateBlob);
    console.log('Template uploaded, URL:', pdfCoUrl);

    // Map data to form fields
    const fieldValues = mapTICDataToFields(data);

    // Log field mapping for debugging
    console.log('TIC field values being sent to pdf.co:');
    fieldValues.slice(0, 15).forEach(f => {
      console.log(`  ${f.fieldName}: "${f.text || f.radioValue || ''}"`);
    });
    if (fieldValues.length > 15) {
      console.log(`  ... and ${fieldValues.length - 15} more fields`);
    }

    // Fill the form using field-based API
    const filledPdf = await pdfco.fillPdfForm(pdfCoUrl, fieldValues);
    console.log('TIC form filled successfully via pdf.co');
    return filledPdf;
  } catch (error) {
    console.error('pdf.co fill failed, falling back to local pdf-lib:', error);
    return fillTICTemplate(data);
  }
}

// ============================================================
// Legacy: Coordinate-based filling for flat PDFs
// Kept as fallback if form field filling doesn't work
// ============================================================

/**
 * Fill TIC template using pdf.co API with coordinate-based text placement
 * This method works for flat PDFs that don't have fillable form fields
 */
export async function fillTICTemplateWithPdfCoCoordinates(data: HouseholdData): Promise<Blob> {
  // Dynamic import to avoid import.meta.env issues in Node.js
  const pdfco = await import('@/services/pdfco');

  if (!pdfco.isPdfCoConfigured()) {
    console.warn('pdf.co not configured, falling back to local pdf-lib');
    return fillTICTemplate(data);
  }

  console.log('Filling TIC form using pdf.co API (coordinate-based)...');

  try {
    // First, load and upload the local PDF template to get a pdf.co URL
    console.log('Loading local PDF template...');
    const templateResponse = await fetch(TEMPLATE_PATH);
    if (!templateResponse.ok) {
      throw new Error(`Failed to load template: ${templateResponse.statusText}`);
    }
    const templateBlob = await templateResponse.blob();

    console.log('Uploading template to pdf.co...');
    const pdfCoUrl = await pdfco.uploadPdf(templateBlob);
    console.log('Template uploaded, URL:', pdfCoUrl);

    // Build text annotations from household data using coordinates
    const annotations = mapHouseholdDataToAnnotations(data);

    // Add text annotations to the PDF
    const filledPdf = await pdfco.addTextToPdf(pdfCoUrl, annotations);
    console.log('TIC form filled successfully via pdf.co');
    return filledPdf;
  } catch (error) {
    console.error('pdf.co fill failed, falling back to local pdf-lib:', error);
    return fillTICTemplate(data);
  }
}

/**
 * Map HouseholdData to pdf.co text annotations using coordinates
 * Uses the same coordinate system as TIC_COORDINATES
 */
function mapHouseholdDataToAnnotations(data: HouseholdData): TextAnnotation[] {
  const annotations: TextAnnotation[] = [];
  const coords = TIC_COORDINATES;

  // Helper to add annotation if text is not empty
  const addAnnotation = (fieldName: string, text: string) => {
    const coord = getCoordinate(coords, fieldName);
    if (text && text.trim()) {
      annotations.push({
        text,
        x: coord.x,
        y: coord.y,
        fontSize: coord.fontSize || 11,
        page: 0,
      });
    }
  };

  // Part I - Property Information
  addAnnotation('effectiveDate', data.effectiveDate);
  addAnnotation('propertyName', data.propertyName);
  addAnnotation('unitNumber', data.unitNumber);
  addAnnotation('address', data.address);
  addAnnotation('cityStateZip', `${data.city}, ${data.state} ${data.zip}`);
  addAnnotation('incomeLimit', `${data.amiLevel}%`);

  // Certification type
  const isAnnual = data.certificationType === 'Annual Recertification';
  const isInitial = data.certificationType === 'Initial Certification';
  if (isInitial) {
    addAnnotation('certInitial', 'X');
  } else if (isAnnual) {
    addAnnotation('certRecert', 'X');
  }

  // Part II - Household Composition
  data.members.forEach((member, index) => {
    if (index >= 6) return;
    const rowNum = index + 1;

    addAnnotation(`member${rowNum}_name`, member.name);
    addAnnotation(`member${rowNum}_relationship`, member.role === 'Head' ? 'Self' : (member.relationship || member.role));
    addAnnotation(`member${rowNum}_dob`, member.dateOfBirth);
    addAnnotation(`member${rowNum}_ftStudent`, 'N');
    addAnnotation(`member${rowNum}_ssn`, member.ssnLast4);
  });

  // Calculate income by member
  const memberIncomes: Record<string, { wages: number; ss: number; other: number }> = {};
  data.members.forEach(member => {
    memberIncomes[member.id] = { wages: 0, ss: 0, other: 0 };
  });

  data.incomeSources.forEach(source => {
    if (!memberIncomes[source.memberId]) return;
    if (source.type === 'employment') {
      memberIncomes[source.memberId].wages += source.annualAmount;
    } else if (source.type === 'social-security' || source.type === 'pension') {
      memberIncomes[source.memberId].ss += source.annualAmount;
    } else {
      memberIncomes[source.memberId].other += source.annualAmount;
    }
  });

  // Part III - Income rows
  data.members.forEach((member, index) => {
    if (index >= 2) return; // Form shows first 2 members' income breakdown
    const rowNum = index + 1;
    const income = memberIncomes[member.id];
    const total = income.wages + income.ss + income.other;

    if (income.wages > 0) addAnnotation(`income${rowNum}_employment`, formatCurrency(income.wages));
    if (income.ss > 0) addAnnotation(`income${rowNum}_ss`, formatCurrency(income.ss));
    if (income.other > 0) addAnnotation(`income${rowNum}_other`, formatCurrency(income.other));
    if (total > 0) addAnnotation(`income${rowNum}_total`, formatCurrency(total));
  });

  // Total income
  addAnnotation('totalIncome', formatCurrency(data.totalAnnualIncome));

  // Part IV - Assets
  addAnnotation('totalAssets', formatCurrency(data.totalAssetValue));
  if (data.totalAssetValue >= 5000) {
    const imputed = data.totalAssetValue * 0.0006;
    addAnnotation('assetImputed', formatCurrency(imputed));
  }

  // Part V - Rent
  addAnnotation('tenantPaidRent', formatCurrency(data.tenantRent));
  addAnnotation('utilityAllowance', formatCurrency(data.utilityAllowance));
  addAnnotation('totalTenantPayment', formatCurrency(data.totalTenantPayment));

  console.log(`Mapped ${annotations.length} text annotations for pdf.co`);
  return annotations;
}

// ============================================================
// Field Discovery - Debug utility to discover PDF field structure
// Run from browser console:
//   import { discoverTICFields } from './src/data/forms/form-generators';
//   discoverTICFields().then(console.log);
// Or access via: window.__discoverTICFields?.()
// ============================================================

// Expose discovery function globally for easy console access
if (typeof window !== 'undefined') {
  (window as any).__discoverTICFields = () => {
    console.log('🔍 Starting TIC PDF field discovery...');
    return discoverTICFields();
  };
}

/**
 * Discover all form fields in the TIC PDF
 * Use this to debug field names, types, and update the TIC_PDFCO_FIELDS mapping
 */
export async function discoverTICFields(): Promise<{
  success: boolean;
  fields: PdfFormField[];
  textFields: PdfFormField[];
  checkboxes: PdfFormField[];
  radioGroups: Record<string, PdfFormField>;
  error?: string;
}> {
  // Dynamic import to avoid import.meta.env issues in Node.js
  const pdfco = await import('@/services/pdfco');

  if (!pdfco.isPdfCoConfigured()) {
    return {
      success: false,
      fields: [],
      textFields: [],
      checkboxes: [],
      radioGroups: {},
      error: 'pdf.co API key not configured',
    };
  }

  try {
    // Load and upload the local PDF template
    console.log('Loading TIC PDF template for field discovery...');
    const templateResponse = await fetch(TEMPLATE_PATH);
    if (!templateResponse.ok) {
      throw new Error(`Failed to load template: ${templateResponse.statusText}`);
    }
    const templateBlob = await templateResponse.blob();
    const pdfCoUrl = await pdfco.uploadPdf(templateBlob);

    // Get all form fields
    const fields = await pdfco.getFormFields(pdfCoUrl);

    // Separate fields by type
    const textFields: PdfFormField[] = [];
    const checkboxes: PdfFormField[] = [];
    const radioGroups: Record<string, PdfFormField> = {};

    fields.forEach(f => {
      if (f.Type === 'RadioButton' || f.FieldName.startsWith('Group')) {
        radioGroups[f.FieldName] = f;
      } else if (f.Type === 'CheckBox') {
        checkboxes.push(f);
      } else {
        textFields.push(f);
      }
    });

    // Sort fields by position (top-to-bottom, left-to-right)
    const sortByPosition = (a: PdfFormField, b: PdfFormField) => {
      if (a.PageIndex !== b.PageIndex) return a.PageIndex - b.PageIndex;
      if (Math.abs(a.Top - b.Top) > 10) return b.Top - a.Top; // Higher Y = higher on page
      return a.Left - b.Left;
    };

    textFields.sort(sortByPosition);
    checkboxes.sort(sortByPosition);

    // Log summary
    console.log('\n📋 TIC PDF FIELD DISCOVERY');
    console.log('='.repeat(60));
    console.log(`Template: ${TEMPLATE_PATH}`);
    console.log(`Total fields: ${fields.length}`);
    console.log(`Text fields: ${textFields.length}`);
    console.log(`Checkboxes: ${checkboxes.length}`);
    console.log(`Radio groups: ${Object.keys(radioGroups).length}`);

    // Log text fields by page
    console.log('\n📝 TEXT FIELDS:');
    let currentPage = -1;
    textFields.forEach((f, i) => {
      if (f.PageIndex !== currentPage) {
        currentPage = f.PageIndex;
        console.log(`\n  --- Page ${currentPage + 1} ---`);
      }
      console.log(`  ${i + 1}. "${f.FieldName}" [${f.Type}] Y=${f.Top.toFixed(0)}, X=${f.Left.toFixed(0)}`);
    });

    // Log checkboxes
    if (checkboxes.length > 0) {
      console.log('\n☑️ CHECKBOXES:');
      checkboxes.forEach((f, i) => {
        console.log(`  ${i + 1}. "${f.FieldName}" Page ${f.PageIndex + 1}, Y=${f.Top.toFixed(0)}`);
      });
    }

    // Log radio groups
    if (Object.keys(radioGroups).length > 0) {
      console.log('\n🔘 RADIO BUTTON GROUPS:');
      Object.entries(radioGroups)
        .sort(([a], [b]) => a.localeCompare(b))
        .forEach(([name, f]) => {
          const options = f.Options ? f.Options.join(', ') : 'N/A';
          console.log(`  "${name}": Options=[${options}], Y=${f.Top.toFixed(0)}`);
        });
    }

    // Generate mapping template
    console.log('\n📋 SUGGESTED FIELD MAPPING:');
    console.log('Copy the field names above and update TIC_PDFCO_FIELDS in tic-template-filler.ts');

    return {
      success: true,
      fields,
      textFields,
      checkboxes,
      radioGroups,
    };
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error';
    console.error('❌ TIC field discovery failed:', errorMsg);
    return {
      success: false,
      fields: [],
      textFields: [],
      checkboxes: [],
      radioGroups: {},
      error: errorMsg,
    };
  }
}
