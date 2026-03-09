// TIC (Tenant Income Certification) Form Generator
// Uses jsPDF to generate form from scratch since template filling is complex

import { jsPDF } from "jspdf";
import { HouseholdData } from "../form-types";

export async function generateTICForm(data: HouseholdData): Promise<Blob> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;
  let y = 40;

  // Helper function to add text
  const addText = (text: string, x: number, yPos: number, size: number = 10, style: "normal" | "bold" = "normal") => {
    doc.setFontSize(size);
    doc.setFont("helvetica", style);
    doc.text(text, x, yPos);
  };

  // Helper for drawing boxes
  const drawBox = (x: number, yPos: number, width: number, height: number, filled: boolean = false) => {
    if (filled) {
      doc.setFillColor(0, 0, 0);
      doc.rect(x, yPos, width, height, "F");
    } else {
      doc.rect(x, yPos, width, height, "S");
    }
  };

  // Helper for checkbox
  const drawCheckbox = (x: number, yPos: number, checked: boolean = false) => {
    doc.rect(x, yPos, 10, 10, "S");
    if (checked) {
      doc.setFont("helvetica", "bold");
      doc.text("X", x + 2, yPos + 8);
    }
  };

  // Header
  addText("TENANT INCOME CERTIFICATION", pageWidth / 2, y, 14, "bold");
  doc.setFont("helvetica", "normal");
  y += 15;
  addText("(For Section 8 PBRA Properties)", pageWidth / 2, y, 10);
  y += 30;

  // Effective Date Section
  addText("Effective Date:", margin, y, 10, "bold");
  addText(data.effectiveDate, margin + 80, y, 10);

  // Move-in / Annual / Other checkboxes
  const isAnnual = data.certificationType === "Annual Recertification";
  const isInitial = data.certificationType === "Initial Certification";
  const isInterim = data.certificationType === "Interim Recertification";

  addText("Move-in", margin + 200, y, 9);
  drawCheckbox(margin + 240, y - 8, isInitial);

  addText("Annual", margin + 270, y, 9);
  drawCheckbox(margin + 305, y - 8, isAnnual);

  addText("Interim", margin + 340, y, 9);
  drawCheckbox(margin + 375, y - 8, isInterim);

  addText("Other", margin + 410, y, 9);
  drawCheckbox(margin + 440, y - 8, false);

  y += 25;

  // Property Information Section
  doc.setDrawColor(0);
  doc.setLineWidth(1);
  doc.line(margin, y, pageWidth - margin, y);
  y += 15;

  addText("PART I - PROPERTY INFORMATION", margin, y, 11, "bold");
  y += 20;

  // Property details in a grid
  addText("Property Name:", margin, y, 9, "bold");
  addText(data.propertyName, margin + 80, y, 9);

  addText("Unit Number:", margin + 250, y, 9, "bold");
  addText(data.unitNumber, margin + 320, y, 9);

  addText("County:", margin + 400, y, 9, "bold");
  addText("Philadelphia", margin + 440, y, 9);
  y += 15;

  addText("Address:", margin, y, 9, "bold");
  addText(data.address, margin + 50, y, 9);

  addText("City:", margin + 250, y, 9, "bold");
  addText(data.city, margin + 280, y, 9);

  addText("State:", margin + 370, y, 9, "bold");
  addText(data.state, margin + 400, y, 9);

  addText("ZIP:", margin + 450, y, 9, "bold");
  addText(data.zip, margin + 475, y, 9);
  y += 15;

  addText("# Bedrooms:", margin, y, 9, "bold");
  addText("2", margin + 70, y, 9);

  addText("Set-Aside:", margin + 150, y, 9, "bold");
  addText(`${data.amiLevel} AMI`, margin + 200, y, 9);
  y += 25;

  // Part II - Household Composition
  doc.line(margin, y, pageWidth - margin, y);
  y += 15;

  addText("PART II - HOUSEHOLD COMPOSITION", margin, y, 11, "bold");
  y += 20;

  // Table header
  const colWidths = [30, 140, 80, 90, 60, 80];
  const colStarts = [margin];
  for (let i = 1; i < colWidths.length; i++) {
    colStarts.push(colStarts[i - 1] + colWidths[i - 1]);
  }

  // Draw header row
  doc.setFillColor(230, 230, 230);
  doc.rect(margin, y, pageWidth - 2 * margin, 18, "F");
  y += 13;

  addText("#", colStarts[0] + 5, y, 8, "bold");
  addText("Household Member Name", colStarts[1] + 5, y, 8, "bold");
  addText("Relationship", colStarts[2] + 5, y, 8, "bold");
  addText("Date of Birth", colStarts[3] + 5, y, 8, "bold");
  addText("F/T Stud", colStarts[4] + 5, y, 8, "bold");
  addText("SSN (Last 4)", colStarts[5] + 5, y, 8, "bold");
  y += 12;

  // Draw member rows
  data.members.forEach((member, index) => {
    doc.rect(margin, y - 7, pageWidth - 2 * margin, 20, "S");
    addText(String(index + 1), colStarts[0] + 5, y + 5, 9);
    addText(member.name, colStarts[1] + 5, y + 5, 9);
    addText(member.role === "Head" ? "Self" : member.relationship || member.role, colStarts[2] + 5, y + 5, 9);
    addText(member.dateOfBirth, colStarts[3] + 5, y + 5, 9);
    addText("No", colStarts[4] + 5, y + 5, 9);
    addText(`***-**-${member.ssnLast4}`, colStarts[5] + 5, y + 5, 9);
    y += 20;
  });

  // Add empty rows
  for (let i = data.members.length; i < 4; i++) {
    doc.rect(margin, y - 7, pageWidth - 2 * margin, 20, "S");
    addText(String(i + 1), colStarts[0] + 5, y + 5, 9);
    y += 20;
  }
  y += 10;

  // Part III - Gross Annual Income
  doc.line(margin, y, pageWidth - margin, y);
  y += 15;

  addText("PART III - GROSS ANNUAL INCOME", margin, y, 11, "bold");
  y += 20;

  // Income table header
  doc.setFillColor(230, 230, 230);
  doc.rect(margin, y, pageWidth - 2 * margin, 18, "F");
  y += 13;

  addText("Household Member", margin + 5, y, 8, "bold");
  addText("Employment/Wages", margin + 150, y, 8, "bold");
  addText("Soc Security/Pension", margin + 260, y, 8, "bold");
  addText("Other Income", margin + 380, y, 8, "bold");
  addText("Total", margin + 470, y, 8, "bold");
  y += 12;

  // Income rows by member
  const memberIncomes: Record<string, { wages: number; ss: number; other: number }> = {};

  data.members.forEach(member => {
    memberIncomes[member.id] = { wages: 0, ss: 0, other: 0 };
  });

  data.incomeSources.forEach(source => {
    if (source.type === "employment") {
      memberIncomes[source.memberId].wages += source.annualAmount;
    } else if (source.type === "social-security" || source.type === "pension") {
      memberIncomes[source.memberId].ss += source.annualAmount;
    } else {
      memberIncomes[source.memberId].other += source.annualAmount;
    }
  });

  let totalWages = 0, totalSS = 0, totalOther = 0;

  data.members.forEach((member, index) => {
    const income = memberIncomes[member.id];
    const memberTotal = income.wages + income.ss + income.other;
    totalWages += income.wages;
    totalSS += income.ss;
    totalOther += income.other;

    doc.rect(margin, y - 7, pageWidth - 2 * margin, 18, "S");
    addText(`${index + 1}. ${member.name}`, margin + 5, y + 5, 9);
    addText(income.wages > 0 ? `$${income.wages.toLocaleString()}` : "-", margin + 150, y + 5, 9);
    addText(income.ss > 0 ? `$${income.ss.toLocaleString()}` : "-", margin + 260, y + 5, 9);
    addText(income.other > 0 ? `$${income.other.toLocaleString()}` : "-", margin + 380, y + 5, 9);
    addText(`$${memberTotal.toLocaleString()}`, margin + 470, y + 5, 9);
    y += 18;
  });

  // Total row
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, y - 7, pageWidth - 2 * margin, 18, "F");
  addText("TOTAL", margin + 5, y + 5, 9, "bold");
  addText(`$${totalWages.toLocaleString()}`, margin + 150, y + 5, 9, "bold");
  addText(`$${totalSS.toLocaleString()}`, margin + 260, y + 5, 9, "bold");
  addText(`$${totalOther.toLocaleString()}`, margin + 380, y + 5, 9, "bold");
  addText(`$${data.totalAnnualIncome.toLocaleString()}`, margin + 470, y + 5, 9, "bold");
  y += 30;

  // Part IV - Assets
  doc.line(margin, y, pageWidth - margin, y);
  y += 15;

  addText("PART IV - INCOME FROM ASSETS", margin, y, 11, "bold");
  y += 20;

  addText("Total Cash Value of Assets:", margin, y, 9, "bold");
  addText(`$${data.totalAssetValue.toLocaleString()}`, margin + 140, y, 9);
  y += 15;

  addText("Total Annual Income from Assets:", margin, y, 9, "bold");
  const assetIncome = data.assets.reduce((sum, a) => sum + (a.annualIncome || 0), 0);
  addText(`$${assetIncome.toLocaleString()}`, margin + 170, y, 9);
  y += 15;

  // Under $5,000 checkbox
  drawCheckbox(margin, y, data.totalAssetValue < 5000);
  addText("Assets are less than $5,000 (Self-Certification Allowed)", margin + 15, y + 8, 9);
  y += 30;

  // Part V - Rent
  doc.line(margin, y, pageWidth - margin, y);
  y += 15;

  addText("PART V - RENT", margin, y, 11, "bold");
  y += 20;

  addText("Tenant Rent:", margin, y, 9, "bold");
  addText(`$${data.tenantRent.toFixed(2)}`, margin + 80, y, 9);

  addText("Utility Allowance:", margin + 180, y, 9, "bold");
  addText(`$${data.utilityAllowance.toFixed(2)}`, margin + 280, y, 9);

  addText("Total:", margin + 380, y, 9, "bold");
  addText(`$${data.totalTenantPayment.toFixed(2)}`, margin + 420, y, 9);
  y += 30;

  // Part VI - Signatures
  doc.line(margin, y, pageWidth - margin, y);
  y += 15;

  addText("PART VI - SIGNATURES", margin, y, 11, "bold");
  y += 20;

  addText("I/We certify that all information provided is true and complete.", margin, y, 9);
  y += 30;

  // Signature lines
  doc.line(margin, y, margin + 200, y);
  doc.line(margin + 300, y, margin + 400, y);
  y += 12;
  addText("Head of Household Signature", margin, y, 8);
  addText("Date", margin + 300, y, 8);
  y += 25;

  doc.line(margin, y, margin + 200, y);
  doc.line(margin + 300, y, margin + 400, y);
  y += 12;
  addText("Spouse/Co-Head Signature", margin, y, 8);
  addText("Date", margin + 300, y, 8);
  y += 40;

  // Owner/Agent Certification
  addText("OWNER/AGENT CERTIFICATION", margin, y, 10, "bold");
  y += 15;
  addText("Based on the information provided, the household qualifies for the following income limit designation:", margin, y, 9);
  y += 20;

  drawCheckbox(margin, y, true);
  addText(`${data.amiLevel} AMI`, margin + 15, y + 8, 9);
  y += 30;

  doc.line(margin, y, margin + 200, y);
  doc.line(margin + 300, y, margin + 400, y);
  y += 12;
  addText("Owner/Agent Signature", margin, y, 8);
  addText("Date", margin + 300, y, 8);

  // Footer
  y = doc.internal.pageSize.getHeight() - 30;
  addText("Form TIC - Section 8 PBRA Compliance (HUD 4350.3)", margin, y, 8);
  addText(`Generated: ${new Date().toLocaleDateString()}`, pageWidth - margin - 100, y, 8);

  return doc.output("blob");
}
