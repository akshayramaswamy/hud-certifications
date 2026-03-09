// Tenant Questionnaire Form Generator
// Uses jsPDF to generate questionnaire form

import { jsPDF } from "jspdf";
import { HouseholdData } from "../form-types";

interface QuestionnaireResponse {
  question: string;
  response: string;
  additionalInfo?: string;
}

export async function generateQuestionnaireForm(data: HouseholdData): Promise<Blob> {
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

  // Helper for checkbox
  const drawCheckbox = (x: number, yPos: number, checked: boolean = false) => {
    doc.rect(x, yPos - 8, 10, 10, "S");
    if (checked) {
      doc.setFont("helvetica", "bold");
      doc.text("X", x + 2, yPos);
    }
  };

  // Header
  addText("TENANT QUESTIONNAIRE", pageWidth / 2 - 80, y, 14, "bold");
  y += 15;
  addText("Annual Recertification Self-Disclosure Form", pageWidth / 2 - 100, y, 10);
  y += 30;

  // Property and Household Info
  doc.setDrawColor(0);
  doc.setLineWidth(0.5);
  doc.rect(margin, y, pageWidth - 2 * margin, 60, "S");
  y += 15;

  addText("Property:", margin + 10, y, 9, "bold");
  addText(data.propertyName, margin + 60, y, 9);
  addText("Unit:", margin + 250, y, 9, "bold");
  addText(data.unitNumber, margin + 280, y, 9);
  y += 15;

  addText("Head of Household:", margin + 10, y, 9, "bold");
  const head = data.members.find(m => m.role === "Head");
  addText(head?.name || "", margin + 110, y, 9);
  y += 15;

  addText("Effective Date:", margin + 10, y, 9, "bold");
  addText(data.effectiveDate, margin + 90, y, 9);
  addText("Certification Type:", margin + 250, y, 9, "bold");
  addText(data.certificationType, margin + 350, y, 9);
  y += 30;

  // Instructions
  addText("INSTRUCTIONS", margin, y, 11, "bold");
  y += 15;
  const instructions = "Please answer all questions completely and accurately. This information will be used to determine your household's eligibility for affordable housing. False statements may result in termination of tenancy.";
  const lines = doc.splitTextToSize(instructions, pageWidth - 2 * margin);
  doc.setFontSize(9);
  doc.text(lines, margin, y);
  y += lines.length * 12 + 20;

  // Questions section
  doc.line(margin, y, pageWidth - margin, y);
  y += 15;
  addText("HOUSEHOLD COMPOSITION", margin, y, 11, "bold");
  y += 20;

  // Question 1
  let qNum = 1;
  addText(`${qNum}. Have there been any changes to your household members since your last certification?`, margin, y, 9);
  y += 15;
  drawCheckbox(margin + 20, y, false);
  addText("Yes", margin + 35, y, 9);
  drawCheckbox(margin + 80, y, true);
  addText("No", margin + 95, y, 9);
  y += 20;

  qNum++;
  addText(`${qNum}. Are all household members listed on this certification currently residing in the unit?`, margin, y, 9);
  y += 15;
  drawCheckbox(margin + 20, y, true);
  addText("Yes", margin + 35, y, 9);
  drawCheckbox(margin + 80, y, false);
  addText("No", margin + 95, y, 9);
  y += 20;

  qNum++;
  addText(`${qNum}. Is any household member a full-time student?`, margin, y, 9);
  y += 15;
  drawCheckbox(margin + 20, y, false);
  addText("Yes", margin + 35, y, 9);
  drawCheckbox(margin + 80, y, true);
  addText("No", margin + 95, y, 9);
  y += 25;

  // Income Section
  doc.line(margin, y, pageWidth - margin, y);
  y += 15;
  addText("INCOME INFORMATION", margin, y, 11, "bold");
  y += 20;

  qNum++;
  addText(`${qNum}. List all sources of income for each household member:`, margin, y, 9);
  y += 15;

  // Income table
  doc.setFillColor(240, 240, 240);
  doc.rect(margin + 20, y, pageWidth - 2 * margin - 20, 15, "F");
  y += 11;
  addText("Member Name", margin + 25, y, 8, "bold");
  addText("Income Type", margin + 150, y, 8, "bold");
  addText("Source", margin + 280, y, 8, "bold");
  addText("Monthly Amount", margin + 420, y, 8, "bold");
  y += 10;

  data.incomeSources.forEach(source => {
    doc.rect(margin + 20, y - 5, pageWidth - 2 * margin - 20, 15, "S");
    addText(source.memberName, margin + 25, y + 5, 8);
    addText(source.type.replace("-", " ").replace(/\b\w/g, l => l.toUpperCase()), margin + 150, y + 5, 8);
    addText(source.source, margin + 280, y + 5, 8);
    addText(`$${source.monthlyAmount.toLocaleString()}`, margin + 420, y + 5, 8);
    y += 15;
  });
  y += 10;

  qNum++;
  addText(`${qNum}. Has any household member started or stopped employment in the last 12 months?`, margin, y, 9);
  y += 15;
  drawCheckbox(margin + 20, y, false);
  addText("Yes", margin + 35, y, 9);
  drawCheckbox(margin + 80, y, true);
  addText("No", margin + 95, y, 9);
  y += 20;

  qNum++;
  addText(`${qNum}. Does any household member receive child support, alimony, or regular cash gifts?`, margin, y, 9);
  y += 15;
  drawCheckbox(margin + 20, y, true);
  addText("Yes - Child Support and Cash Gifts received", margin + 35, y, 9);
  drawCheckbox(margin + 280, y, false);
  addText("No", margin + 295, y, 9);
  y += 25;

  // Assets Section
  doc.line(margin, y, pageWidth - margin, y);
  y += 15;
  addText("ASSETS INFORMATION", margin, y, 11, "bold");
  y += 20;

  qNum++;
  addText(`${qNum}. List all assets owned by household members (bank accounts, investments, property, etc.):`, margin, y, 9);
  y += 15;

  // Assets table
  doc.setFillColor(240, 240, 240);
  doc.rect(margin + 20, y, pageWidth - 2 * margin - 20, 15, "F");
  y += 11;
  addText("Member Name", margin + 25, y, 8, "bold");
  addText("Asset Type", margin + 150, y, 8, "bold");
  addText("Institution", margin + 280, y, 8, "bold");
  addText("Current Value", margin + 420, y, 8, "bold");
  y += 10;

  data.assets.forEach(asset => {
    doc.rect(margin + 20, y - 5, pageWidth - 2 * margin - 20, 15, "S");
    addText(asset.memberName, margin + 25, y + 5, 8);
    addText(asset.type.charAt(0).toUpperCase() + asset.type.slice(1), margin + 150, y + 5, 8);
    addText(asset.institution, margin + 280, y + 5, 8);
    addText(`$${asset.currentValue.toLocaleString()}`, margin + 420, y + 5, 8);
    y += 15;
  });
  y += 10;

  addText(`Total Assets: $${data.totalAssetValue.toLocaleString()}`, margin + 20, y, 9, "bold");
  y += 20;

  qNum++;
  addText(`${qNum}. Have you disposed of any assets for less than fair market value in the last 2 years?`, margin, y, 9);
  y += 15;
  drawCheckbox(margin + 20, y, false);
  addText("Yes", margin + 35, y, 9);
  drawCheckbox(margin + 80, y, true);
  addText("No", margin + 95, y, 9);
  y += 30;

  // Certification
  doc.line(margin, y, pageWidth - margin, y);
  y += 15;
  addText("CERTIFICATION", margin, y, 11, "bold");
  y += 15;

  const certText = "I/We certify that all information provided in this questionnaire is true and accurate to the best of my/our knowledge. I/We understand that providing false information may result in termination of assistance.";
  const certLines = doc.splitTextToSize(certText, pageWidth - 2 * margin);
  doc.setFontSize(9);
  doc.text(certLines, margin, y);
  y += certLines.length * 12 + 25;

  // Signature lines for each member
  data.members.forEach((member, index) => {
    if (y > doc.internal.pageSize.getHeight() - 100) {
      doc.addPage();
      y = 40;
    }

    doc.line(margin, y, margin + 200, y);
    doc.line(margin + 350, y, margin + 450, y);
    y += 12;
    addText(`${member.name} Signature`, margin, y, 8);
    addText("Date", margin + 350, y, 8);
    y += 25;
  });

  // Footer
  y = doc.internal.pageSize.getHeight() - 30;
  addText("Tenant Questionnaire - Annual Recertification", margin, y, 8);
  addText(`Generated: ${new Date().toLocaleDateString()}`, pageWidth - margin - 100, y, 8);

  return doc.output("blob");
}
