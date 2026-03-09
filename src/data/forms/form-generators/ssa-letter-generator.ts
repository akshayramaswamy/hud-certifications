// SSA Award Letter Generator
// Uses jsPDF to generate Social Security Award Letter

import { jsPDF } from "jspdf";
import { HouseholdData } from "../form-types";

export async function generateSSALetterForm(data: HouseholdData): Promise<Blob> {
  // Find social security income source
  const ssSource = data.incomeSources.find(s => s.type === "social-security");
  if (!ssSource) {
    throw new Error("No social security income found for SSA letter generation");
  }

  const member = data.members.find(m => m.id === ssSource.memberId);
  if (!member) {
    throw new Error("Member not found for SSA letter");
  }

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 60;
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

  // SSA Logo placeholder (would be image in real implementation)
  doc.setFillColor(0, 51, 102);
  doc.rect(margin, y, 50, 50, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("SSA", margin + 8, y + 32);
  doc.setTextColor(0, 0, 0);

  // Header text
  addText("Social Security Administration", margin + 65, y + 20, 14, "bold");
  addText("Office of Retirement and Survivors Insurance", margin + 65, y + 35, 10);
  y += 80;

  // Date
  const today = new Date();
  const letterDate = new Date(today.getFullYear(), 0, 15); // January 15 of current year
  addText(letterDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }), margin, y, 10);
  y += 30;

  // Recipient address
  addText(member.name, margin, y, 10);
  y += 14;
  addText(data.address, margin, y, 10);
  y += 14;
  addText(`${data.city}, ${data.state} ${data.zip}`, margin, y, 10);
  y += 30;

  // Claim number
  addText("Claim Number:", margin, y, 10, "bold");
  addText(`XXX-XX-${member.ssnLast4}`, margin + 90, y, 10);
  y += 30;

  // Title
  addCenteredText("SOCIAL SECURITY BENEFIT VERIFICATION LETTER", y, 12, "bold");
  y += 30;

  // Salutation
  addText(`Dear ${member.name}:`, margin, y, 10);
  y += 25;

  // Body paragraphs
  const para1 = `This letter is to confirm that you are receiving Social Security benefits. The information below shows your current benefit amount and payment information.`;
  const para1Lines = doc.splitTextToSize(para1, pageWidth - 2 * margin);
  doc.setFontSize(10);
  doc.text(para1Lines, margin, y);
  y += para1Lines.length * 14 + 20;

  // Benefit Information Box
  doc.setDrawColor(0, 51, 102);
  doc.setLineWidth(1);
  doc.rect(margin, y, pageWidth - 2 * margin, 120, "S");

  doc.setFillColor(0, 51, 102);
  doc.rect(margin, y, pageWidth - 2 * margin, 25, "F");
  doc.setTextColor(255, 255, 255);
  addText("BENEFIT INFORMATION", margin + 10, y + 17, 11, "bold");
  doc.setTextColor(0, 0, 0);
  y += 35;

  // Benefit details
  addText("Beneficiary Name:", margin + 15, y, 10, "bold");
  addText(member.name, margin + 130, y, 10);
  y += 18;

  addText("Type of Benefit:", margin + 15, y, 10, "bold");
  addText("Retirement Insurance Benefits", margin + 130, y, 10);
  y += 18;

  addText("Monthly Benefit Amount:", margin + 15, y, 10, "bold");
  addText(`$${ssSource.monthlyAmount.toLocaleString()}.00`, margin + 160, y, 10);
  y += 18;

  addText("Annual Benefit Amount:", margin + 15, y, 10, "bold");
  addText(`$${ssSource.annualAmount.toLocaleString()}.00`, margin + 160, y, 10);
  y += 18;

  addText("Effective Date:", margin + 15, y, 10, "bold");
  addText("January 2024", margin + 130, y, 10);
  y += 40;

  // Payment Information
  const para2 = `Your benefits are deposited into your designated bank account on the third Wednesday of each month. If you need to update your direct deposit information, please contact us or visit your local Social Security office.`;
  const para2Lines = doc.splitTextToSize(para2, pageWidth - 2 * margin);
  doc.setFontSize(10);
  doc.text(para2Lines, margin, y);
  y += para2Lines.length * 14 + 20;

  // COLA Notice
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, y, pageWidth - 2 * margin, 45, "F");
  y += 15;
  addText("Cost-of-Living Adjustment (COLA) Notice:", margin + 10, y, 9, "bold");
  y += 14;
  const colaText = `Your benefit amount reflects the ${today.getFullYear()} cost-of-living adjustment. Any future adjustments will be communicated in writing.`;
  const colaLines = doc.splitTextToSize(colaText, pageWidth - 2 * margin - 20);
  doc.setFontSize(9);
  doc.text(colaLines, margin + 10, y);
  y += 35;

  // Verification statement
  const para3 = `This letter may be used to verify your Social Security benefit status. If additional verification is needed, the verifying party may contact the Social Security Administration at 1-800-772-1213 (TTY 1-800-325-0778).`;
  const para3Lines = doc.splitTextToSize(para3, pageWidth - 2 * margin);
  doc.setFontSize(10);
  doc.text(para3Lines, margin, y);
  y += para3Lines.length * 14 + 25;

  // Closing
  addText("Sincerely,", margin, y, 10);
  y += 40;

  // Signature line
  doc.setDrawColor(0);
  doc.setLineWidth(0.5);
  doc.line(margin, y, margin + 150, y);
  y += 15;
  addText("Regional Commissioner", margin, y, 10);
  addText("Philadelphia Region", margin, y + 14, 10);
  y += 40;

  // Footer box
  doc.setDrawColor(150, 150, 150);
  doc.rect(margin, y, pageWidth - 2 * margin, 60, "S");
  y += 15;
  addText("IMPORTANT INFORMATION", margin + 10, y, 9, "bold");
  y += 12;
  doc.setFontSize(8);
  doc.text("If you have questions about your benefits, call 1-800-772-1213 (TTY 1-800-325-0778).", margin + 10, y);
  y += 10;
  doc.text("Our lines are open Monday through Friday, 8:00 a.m. to 7:00 p.m. local time.", margin + 10, y);
  y += 10;
  doc.text("You can also visit www.ssa.gov or your local Social Security office.", margin + 10, y);

  // Page footer
  y = doc.internal.pageSize.getHeight() - 30;
  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text("SSA-1099 | Social Security Administration | www.ssa.gov", margin, y);
  doc.text(`Page 1 of 1`, pageWidth - margin - 50, y);

  return doc.output("blob");
}
