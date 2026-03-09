// Prior Year Signed TIC Generator
// Generates "signed" versions of historical TIC forms for prior recertifications

import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { HouseholdData } from '../form-types';
import { PriorRecertificationData } from '../prior-years-data';
import { formatCurrency } from '../pdf-utils';

/**
 * Generate a signed TIC form for a prior year recertification
 * This adds signature marks to simulate a completed/signed document
 */
export async function generateSignedPriorYearTIC(recert: PriorRecertificationData): Promise<Blob> {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]); // Letter size
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const italicFont = await pdfDoc.embedFont(StandardFonts.HelveticaOblique);

  const { width, height } = page.getSize();
  const margin = 50;
  const data = recert.householdData;

  // Draw header with "SIGNED" watermark
  drawSignedHeader(page, font, boldFont, recert, margin, height, width);

  // Draw property information
  drawPropertyInfo(page, font, boldFont, data, margin, height);

  // Draw household composition
  drawHouseholdComposition(page, font, boldFont, data, margin, height);

  // Draw income information
  drawIncomeInfo(page, font, boldFont, data, margin, height);

  // Draw asset information
  drawAssetInfo(page, font, boldFont, data, margin, height);

  // Draw rent information
  drawRentInfo(page, font, boldFont, data, margin, height);

  // Draw signature section with actual signatures
  drawSignatureSection(page, font, boldFont, italicFont, recert, margin, height);

  // Draw approval stamp
  drawApprovalStamp(page, boldFont, recert, width, height);

  const pdfBytes = await pdfDoc.save();
  return new Blob([pdfBytes], { type: 'application/pdf' });
}

function drawSignedHeader(
  page: any,
  font: any,
  boldFont: any,
  recert: PriorRecertificationData,
  margin: number,
  height: number,
  width: number
): void {
  const startY = height - 40;

  // Title
  page.drawText('TENANT INCOME CERTIFICATION', {
    x: width / 2 - 120,
    y: startY,
    size: 14,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  page.drawText('(Section 8 PBRA Program)', {
    x: width / 2 - 50,
    y: startY - 16,
    size: 10,
    font: font,
    color: rgb(0.3, 0.3, 0.3),
  });

  // "SIGNED" watermark
  page.drawText('SIGNED & APPROVED', {
    x: margin,
    y: startY - 5,
    size: 11,
    font: boldFont,
    color: rgb(0, 0.5, 0),
  });

  // Effective Date and Certification Type
  page.drawText(`Effective Date: ${recert.effectiveDate}`, {
    x: margin,
    y: startY - 50,
    size: 10,
    font: font,
    color: rgb(0, 0, 0),
  });

  const certType = recert.type === 'Annual Recertification' ? '[X] Annual' :
                   recert.type === 'Initial Certification' ? '[X] Initial' : '[X] Interim';
  page.drawText(certType, {
    x: width - margin - 100,
    y: startY - 50,
    size: 10,
    font: boldFont,
    color: rgb(0, 0, 0),
  });
}

function drawPropertyInfo(page: any, font: any, boldFont: any, data: HouseholdData, margin: number, height: number): void {
  const startY = height - 100;

  page.drawText('PART I - PROPERTY INFORMATION', {
    x: margin,
    y: startY,
    size: 11,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  // Draw border
  page.drawRectangle({
    x: margin,
    y: startY - 55,
    width: 512,
    height: 50,
    borderColor: rgb(0.7, 0.7, 0.7),
    borderWidth: 1,
  });

  page.drawText(`Property: ${data.propertyName}`, {
    x: margin + 10,
    y: startY - 20,
    size: 11,
    font: font,
    color: rgb(0, 0, 0),
  });

  page.drawText(`Unit: ${data.unitNumber}`, {
    x: margin + 250,
    y: startY - 20,
    size: 11,
    font: font,
    color: rgb(0, 0, 0),
  });

  page.drawText(`Set-Aside: ${data.amiLevel} AMI`, {
    x: margin + 380,
    y: startY - 20,
    size: 11,
    font: font,
    color: rgb(0, 0, 0),
  });

  page.drawText(`Address: ${data.address}, ${data.city}, ${data.state} ${data.zip}`, {
    x: margin + 10,
    y: startY - 40,
    size: 11,
    font: font,
    color: rgb(0, 0, 0),
  });
}

function drawHouseholdComposition(page: any, font: any, boldFont: any, data: HouseholdData, margin: number, height: number): void {
  const startY = height - 170;

  page.drawText('PART II - HOUSEHOLD COMPOSITION', {
    x: margin,
    y: startY,
    size: 11,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  // Table header
  page.drawRectangle({
    x: margin,
    y: startY - 25,
    width: 512,
    height: 20,
    color: rgb(0.9, 0.9, 0.9),
  });

  const headers = ['#', 'Name', 'Relationship', 'DOB', 'Student', 'SSN'];
  const colX = [margin + 10, margin + 30, margin + 180, margin + 280, margin + 360, margin + 420];

  headers.forEach((header, i) => {
    page.drawText(header, {
      x: colX[i],
      y: startY - 18,
      size: 11,
      font: boldFont,
      color: rgb(0, 0, 0),
    });
  });

  // Member rows
  data.members.forEach((member, index) => {
    const y = startY - 45 - (index * 18);

    page.drawText(`${index + 1}`, { x: colX[0], y, size: 11, font, color: rgb(0, 0, 0) });
    page.drawText(member.name, { x: colX[1], y, size: 11, font, color: rgb(0, 0, 0) });
    page.drawText(member.role === 'Head' ? 'Self' : member.relationship || member.role, { x: colX[2], y, size: 11, font, color: rgb(0, 0, 0) });
    page.drawText(member.dateOfBirth, { x: colX[3], y, size: 11, font, color: rgb(0, 0, 0) });
    page.drawText('No', { x: colX[4], y, size: 11, font, color: rgb(0, 0, 0) });
    page.drawText(`XXX-XX-${member.ssnLast4}`, { x: colX[5], y, size: 11, font, color: rgb(0, 0, 0) });
  });
}

function drawIncomeInfo(page: any, font: any, boldFont: any, data: HouseholdData, margin: number, height: number): void {
  const startY = height - 280;

  page.drawText('PART III - GROSS ANNUAL INCOME', {
    x: margin,
    y: startY,
    size: 11,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  // Calculate income by member
  const memberIncomes: Record<string, { wages: number; ss: number; other: number }> = {};
  data.members.forEach(member => {
    memberIncomes[member.id] = { wages: 0, ss: 0, other: 0 };
  });

  data.incomeSources.forEach(source => {
    if (source.type === 'employment') {
      memberIncomes[source.memberId].wages += source.annualAmount;
    } else if (source.type === 'social-security' || source.type === 'pension') {
      memberIncomes[source.memberId].ss += source.annualAmount;
    } else {
      memberIncomes[source.memberId].other += source.annualAmount;
    }
  });

  // Table header
  page.drawRectangle({
    x: margin,
    y: startY - 25,
    width: 512,
    height: 20,
    color: rgb(0.9, 0.9, 0.9),
  });

  const headers = ['Member', 'Employment', 'SS/Pension', 'Other', 'Total'];
  const colX = [margin + 10, margin + 150, margin + 260, margin + 360, margin + 450];

  headers.forEach((header, i) => {
    page.drawText(header, {
      x: colX[i],
      y: startY - 18,
      size: 11,
      font: boldFont,
      color: rgb(0, 0, 0),
    });
  });

  let totalWages = 0, totalSS = 0, totalOther = 0;

  data.members.forEach((member, index) => {
    const y = startY - 45 - (index * 18);
    const income = memberIncomes[member.id];
    const memberTotal = income.wages + income.ss + income.other;
    totalWages += income.wages;
    totalSS += income.ss;
    totalOther += income.other;

    page.drawText(member.name, { x: colX[0], y, size: 11, font, color: rgb(0, 0, 0) });
    page.drawText(income.wages > 0 ? formatCurrency(income.wages) : '-', { x: colX[1], y, size: 11, font, color: rgb(0, 0, 0) });
    page.drawText(income.ss > 0 ? formatCurrency(income.ss) : '-', { x: colX[2], y, size: 11, font, color: rgb(0, 0, 0) });
    page.drawText(income.other > 0 ? formatCurrency(income.other) : '-', { x: colX[3], y, size: 11, font, color: rgb(0, 0, 0) });
    page.drawText(formatCurrency(memberTotal), { x: colX[4], y, size: 11, font, color: rgb(0, 0, 0) });
  });

  // Total row
  const totalY = startY - 45 - (data.members.length * 18) - 5;
  page.drawRectangle({
    x: margin,
    y: totalY - 5,
    width: 512,
    height: 18,
    color: rgb(0.95, 0.95, 0.95),
  });

  page.drawText('TOTAL', { x: colX[0], y: totalY + 3, size: 11, font: boldFont, color: rgb(0, 0, 0) });
  page.drawText(formatCurrency(totalWages), { x: colX[1], y: totalY + 3, size: 11, font: boldFont, color: rgb(0, 0, 0) });
  page.drawText(formatCurrency(totalSS), { x: colX[2], y: totalY + 3, size: 11, font: boldFont, color: rgb(0, 0, 0) });
  page.drawText(formatCurrency(totalOther), { x: colX[3], y: totalY + 3, size: 11, font: boldFont, color: rgb(0, 0, 0) });
  page.drawText(formatCurrency(data.totalAnnualIncome), { x: colX[4], y: totalY + 3, size: 11, font: boldFont, color: rgb(0, 0, 0) });
}

function drawAssetInfo(page: any, font: any, boldFont: any, data: HouseholdData, margin: number, height: number): void {
  const startY = height - 400;

  page.drawText('PART IV - ASSETS', {
    x: margin,
    y: startY,
    size: 11,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  page.drawText(`Total Asset Value: ${formatCurrency(data.totalAssetValue)}`, {
    x: margin + 10,
    y: startY - 20,
    size: 11,
    font: font,
    color: rgb(0, 0, 0),
  });

  if (data.totalAssetValue < 5000) {
    page.drawText('[X] Assets under $5,000 (Self-Certified)', {
      x: margin + 250,
      y: startY - 20,
      size: 11,
      font: font,
      color: rgb(0, 0, 0),
    });
  }
}

function drawRentInfo(page: any, font: any, boldFont: any, data: HouseholdData, margin: number, height: number): void {
  const startY = height - 450;

  page.drawText('PART V - RENT', {
    x: margin,
    y: startY,
    size: 11,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  page.drawText(`Tenant Rent: ${formatCurrency(data.tenantRent)}`, {
    x: margin + 10,
    y: startY - 20,
    size: 11,
    font: font,
    color: rgb(0, 0, 0),
  });

  page.drawText(`Utility Allowance: ${formatCurrency(data.utilityAllowance)}`, {
    x: margin + 180,
    y: startY - 20,
    size: 11,
    font: font,
    color: rgb(0, 0, 0),
  });

  page.drawText(`Total: ${formatCurrency(data.totalTenantPayment)}`, {
    x: margin + 380,
    y: startY - 20,
    size: 11,
    font: boldFont,
    color: rgb(0, 0, 0),
  });
}

function drawSignatureSection(
  page: any,
  font: any,
  boldFont: any,
  italicFont: any,
  recert: PriorRecertificationData,
  margin: number,
  height: number
): void {
  const startY = height - 510;

  page.drawText('PART VI - SIGNATURES', {
    x: margin,
    y: startY,
    size: 11,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  page.drawText('I/We certify that all information provided is true and complete.', {
    x: margin + 10,
    y: startY - 20,
    size: 11,
    font: font,
    color: rgb(0, 0, 0),
  });

  // Head of Household signature
  page.drawText('Riccardo Garcia', {
    x: margin + 20,
    y: startY - 50,
    size: 12,
    font: italicFont,
    color: rgb(0, 0, 0.6),
  });

  page.drawText('___________________________', {
    x: margin + 10,
    y: startY - 55,
    size: 10,
    font: font,
    color: rgb(0, 0, 0),
  });
  page.drawText('Head of Household', {
    x: margin + 10,
    y: startY - 67,
    size: 11,
    font: font,
    color: rgb(0.3, 0.3, 0.3),
  });

  page.drawText(recert.signatureDate, {
    x: margin + 200,
    y: startY - 50,
    size: 10,
    font: font,
    color: rgb(0, 0, 0),
  });
  page.drawText('____________', {
    x: margin + 200,
    y: startY - 55,
    size: 10,
    font: font,
    color: rgb(0, 0, 0),
  });
  page.drawText('Date', {
    x: margin + 200,
    y: startY - 67,
    size: 11,
    font: font,
    color: rgb(0.3, 0.3, 0.3),
  });

  // Co-Head signature
  if (recert.signedBy.length > 1) {
    page.drawText('Maria Garcia', {
      x: margin + 20,
      y: startY - 95,
      size: 12,
      font: italicFont,
      color: rgb(0, 0, 0.6),
    });

    page.drawText('___________________________', {
      x: margin + 10,
      y: startY - 100,
      size: 10,
      font: font,
      color: rgb(0, 0, 0),
    });
    page.drawText('Spouse/Co-Head', {
      x: margin + 10,
      y: startY - 112,
      size: 11,
      font: font,
      color: rgb(0.3, 0.3, 0.3),
    });

    page.drawText(recert.signatureDate, {
      x: margin + 200,
      y: startY - 95,
      size: 10,
      font: font,
      color: rgb(0, 0, 0),
    });
    page.drawText('____________', {
      x: margin + 200,
      y: startY - 100,
      size: 10,
      font: font,
      color: rgb(0, 0, 0),
    });
    page.drawText('Date', {
      x: margin + 200,
      y: startY - 112,
      size: 11,
      font: font,
      color: rgb(0.3, 0.3, 0.3),
    });
  }

  // Owner/Agent signature
  page.drawText('OWNER/AGENT CERTIFICATION', {
    x: margin,
    y: startY - 145,
    size: 10,
    font: boldFont,
    color: rgb(0, 0, 0),
  });

  page.drawText(`Household qualifies for ${recert.householdData.amiLevel} AMI designation.`, {
    x: margin + 10,
    y: startY - 160,
    size: 11,
    font: font,
    color: rgb(0, 0, 0),
  });

  page.drawText('J. Smith, Compliance Manager', {
    x: margin + 20,
    y: startY - 185,
    size: 12,
    font: italicFont,
    color: rgb(0, 0, 0.6),
  });

  page.drawText('___________________________', {
    x: margin + 10,
    y: startY - 190,
    size: 10,
    font: font,
    color: rgb(0, 0, 0),
  });
  page.drawText('Owner/Agent', {
    x: margin + 10,
    y: startY - 202,
    size: 11,
    font: font,
    color: rgb(0.3, 0.3, 0.3),
  });

  page.drawText(recert.signatureDate, {
    x: margin + 200,
    y: startY - 185,
    size: 10,
    font: font,
    color: rgb(0, 0, 0),
  });
  page.drawText('____________', {
    x: margin + 200,
    y: startY - 190,
    size: 10,
    font: font,
    color: rgb(0, 0, 0),
  });
  page.drawText('Date', {
    x: margin + 200,
    y: startY - 202,
    size: 11,
    font: font,
    color: rgb(0.3, 0.3, 0.3),
  });
}

function drawApprovalStamp(page: any, boldFont: any, recert: PriorRecertificationData, width: number, height: number): void {
  if (recert.status === 'Approved') {
    // Draw approval stamp in corner
    page.drawRectangle({
      x: width - 160,
      y: height - 120,
      width: 120,
      height: 50,
      borderColor: rgb(0, 0.5, 0),
      borderWidth: 2,
    });

    page.drawText('APPROVED', {
      x: width - 140,
      y: height - 90,
      size: 14,
      font: boldFont,
      color: rgb(0, 0.5, 0),
    });

    page.drawText(recert.signatureDate, {
      x: width - 135,
      y: height - 108,
      size: 10,
      font: boldFont,
      color: rgb(0, 0.5, 0),
    });
  }

  // Footer
  page.drawText(`Form TIC - ${recert.year}`, {
    x: 50,
    y: 30,
    size: 11,
    font: boldFont,
    color: rgb(0.5, 0.5, 0.5),
  });

  page.drawText(`Certification ID: ${recert.householdData.certificationId}`, {
    x: width - 180,
    y: 30,
    size: 11,
    font: boldFont,
    color: rgb(0.5, 0.5, 0.5),
  });
}
