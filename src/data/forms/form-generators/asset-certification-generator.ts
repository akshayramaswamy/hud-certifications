// Under $5,000 Asset Certification Generator
// Uses jsPDF to generate asset self-certification form

import { jsPDF } from "jspdf";
import { HouseholdData } from "../form-types";

export async function generateAssetCertificationForm(data: HouseholdData): Promise<Blob> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 50;
  let y = 50;

  // Helper functions
  const addText = (text: string, x: number, yPos: number, size: number = 10, style: "normal" | "bold" = "normal") => {
    doc.setFontSize(size);
    doc.setFont("helvetica", style);
    doc.text(text, x, yPos);
  };

  const addCenteredText = (text: string, yPos: number, size: number = 10, style: "normal" | "bold" = "normal") => {
    doc.setFontSize(size);
    doc.setFont("helvetica", style);
    const textWidth = doc.getStringUnitWidth(text) * size / doc.internal.scaleFactor;
    doc.text(text, (pageWidth - textWidth) / 2, yPos);
  };

  const drawCheckbox = (x: number, yPos: number, checked: boolean = false) => {
    doc.rect(x, yPos - 8, 10, 10, "S");
    if (checked) {
      doc.setFont("helvetica", "bold");
      doc.text("X", x + 2, yPos);
    }
  };

  // Header with gray background
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, y, pageWidth - 2 * margin, 60, "F");
  y += 25;

  addCenteredText("UNDER $5,000 ASSET CERTIFICATION", y, 14, "bold");
  y += 18;
  addCenteredText("(Self-Certification for Low-Income Housing Tax Credit Program)", y, 10);
  y += 40;

  // Property Information
  doc.setDrawColor(0);
  doc.setLineWidth(1);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;
  addText("PROPERTY INFORMATION", margin, y, 11, "bold");
  y += 20;

  addText("Property Name:", margin, y, 9, "bold");
  addText(data.propertyName, margin + 85, y, 9);

  addText("Unit Number:", margin + 280, y, 9, "bold");
  addText(data.unitNumber, margin + 355, y, 9);
  y += 18;

  addText("Address:", margin, y, 9, "bold");
  addText(`${data.address}, ${data.city}, ${data.state} ${data.zip}`, margin + 55, y, 9);
  y += 18;

  addText("Effective Date:", margin, y, 9, "bold");
  addText(data.effectiveDate, margin + 85, y, 9);

  addText("Certification Type:", margin + 280, y, 9, "bold");
  addText(data.certificationType, margin + 380, y, 9);
  y += 30;

  // Household Members Section
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;
  addText("HOUSEHOLD MEMBERS", margin, y, 11, "bold");
  y += 20;

  // Table header
  doc.setFillColor(230, 230, 230);
  doc.rect(margin, y, pageWidth - 2 * margin, 18, "F");
  y += 13;
  addText("#", margin + 10, y, 8, "bold");
  addText("Name", margin + 40, y, 8, "bold");
  addText("Relationship", margin + 200, y, 8, "bold");
  addText("Date of Birth", margin + 320, y, 8, "bold");
  addText("SSN (Last 4)", margin + 420, y, 8, "bold");
  y += 15;

  // Member rows
  data.members.forEach((member, index) => {
    doc.rect(margin, y - 10, pageWidth - 2 * margin, 20, "S");
    addText(String(index + 1), margin + 10, y + 2, 9);
    addText(member.name, margin + 40, y + 2, 9);
    addText(member.role === "Head" ? "Self" : member.relationship || member.role, margin + 200, y + 2, 9);
    addText(member.dateOfBirth, margin + 320, y + 2, 9);
    addText(`***-**-${member.ssnLast4}`, margin + 420, y + 2, 9);
    y += 20;
  });
  y += 15;

  // Asset Declaration Section
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;
  addText("ASSET DECLARATION", margin, y, 11, "bold");
  y += 25;

  // Declaration text
  const declaration = "I/We, the undersigned, hereby certify that the total combined cash value of all assets owned by all household members listed above is less than $5,000.00.";
  const declLines = doc.splitTextToSize(declaration, pageWidth - 2 * margin);
  doc.setFontSize(10);
  doc.text(declLines, margin, y);
  y += declLines.length * 14 + 20;

  // Asset Summary Box
  doc.setFillColor(245, 245, 245);
  doc.rect(margin, y, pageWidth - 2 * margin, 100, "F");
  doc.rect(margin, y, pageWidth - 2 * margin, 100, "S");
  y += 20;

  addText("ASSET SUMMARY", margin + 10, y, 10, "bold");
  y += 20;

  // List assets if any
  if (data.assets.length > 0) {
    data.assets.forEach(asset => {
      addText(`${asset.memberName}:`, margin + 15, y, 9, "bold");
      addText(`${asset.type.charAt(0).toUpperCase() + asset.type.slice(1)} at ${asset.institution}`, margin + 120, y, 9);
      addText(`$${asset.currentValue.toLocaleString()}`, margin + 400, y, 9);
      y += 15;
    });
  } else {
    addText("No assets reported", margin + 15, y, 9);
    y += 15;
  }

  y += 10;
  doc.setLineWidth(0.5);
  doc.line(margin + 300, y, margin + 460, y);
  y += 5;

  addText("TOTAL ASSET VALUE:", margin + 15, y + 10, 10, "bold");
  addText(`$${data.totalAssetValue.toLocaleString()}.00`, margin + 400, y + 10, 10, "bold");
  y += 35;

  // Certification checkbox
  drawCheckbox(margin, y, data.totalAssetValue < 5000);
  addText("I certify that total household assets are UNDER $5,000", margin + 20, y, 10, "bold");
  y += 30;

  // Regulatory Note
  doc.setFillColor(255, 255, 230);
  doc.rect(margin, y, pageWidth - 2 * margin, 50, "F");
  doc.setDrawColor(200, 180, 0);
  doc.rect(margin, y, pageWidth - 2 * margin, 50, "S");
  y += 15;
  addText("HOTMA Regulation Note:", margin + 10, y, 9, "bold");
  y += 12;
  const hotmaNote = "Per HOTMA regulations, households with assets under $50,000 are not required to provide third-party verification of asset values. This self-certification is sufficient for compliance purposes.";
  const hotmaLines = doc.splitTextToSize(hotmaNote, pageWidth - 2 * margin - 20);
  doc.setFontSize(8);
  doc.text(hotmaLines, margin + 10, y);
  y += 45;

  // Additional Certifications
  doc.setDrawColor(0);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;
  addText("ADDITIONAL CERTIFICATIONS", margin, y, 11, "bold");
  y += 20;

  const certifications = [
    "I/We have not disposed of any assets for less than fair market value during the past two years.",
    "I/We understand that falsifying information may result in termination of tenancy and potential legal action.",
    "I/We agree to report any changes in household assets that would cause total assets to exceed $5,000.",
  ];

  certifications.forEach((cert, index) => {
    drawCheckbox(margin, y, true);
    const certLines = doc.splitTextToSize(cert, pageWidth - 2 * margin - 30);
    doc.setFontSize(9);
    doc.text(certLines, margin + 20, y);
    y += certLines.length * 12 + 15;
  });
  y += 10;

  // Signature Section
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;
  addText("SIGNATURES", margin, y, 11, "bold");
  y += 15;
  addText("All adult household members must sign below:", margin, y, 9);
  y += 25;

  // Signature lines for each adult member
  data.members.forEach((member, index) => {
    if (member.role !== "Dependent") {
      doc.line(margin, y, margin + 220, y);
      doc.line(margin + 350, y, margin + 460, y);
      y += 12;
      addText(member.name, margin, y, 8);
      addText("Date", margin + 350, y, 8);
      y += 25;
    }
  });

  // Owner/Manager Section
  y += 10;
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, y, pageWidth - 2 * margin, 70, "F");
  y += 20;
  addText("OWNER/MANAGER CERTIFICATION", margin + 10, y, 10, "bold");
  y += 20;
  addText("I have reviewed this certification and verified the household's eligibility.", margin + 10, y, 9);
  y += 25;
  doc.line(margin + 10, y, margin + 200, y);
  doc.line(margin + 350, y, margin + 460, y);
  y += 12;
  addText("Owner/Agent Signature", margin + 10, y, 8);
  addText("Date", margin + 350, y, 8);

  // Footer
  y = doc.internal.pageSize.getHeight() - 40;
  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text("Under $5,000 Asset Self-Certification | Section 8 PBRA (HUD 4350.3 §5-7.g)", margin, y);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, pageWidth - margin - 100, y);
  y += 10;
  doc.text("This form is valid for one certification period only.", margin, y);

  return doc.output("blob");
}
