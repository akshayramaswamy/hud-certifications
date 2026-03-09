// Cash Gift Affidavit Generator
// Uses jsPDF to generate Gift Affidavit form

import { jsPDF } from "jspdf";
import { HouseholdData } from "../form-types";

export async function generateGiftAffidavitForm(data: HouseholdData): Promise<Blob> {
  // Find cash gift income source
  const giftSource = data.incomeSources.find(s => s.type === "cash-gifts");
  if (!giftSource) {
    throw new Error("No cash gift income found for affidavit generation");
  }

  const recipient = data.members.find(m => m.id === giftSource.memberId);
  if (!recipient) {
    throw new Error("Recipient member not found for gift affidavit");
  }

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

  const drawUnderline = (x: number, yPos: number, width: number) => {
    doc.setLineWidth(0.5);
    doc.line(x, yPos + 2, x + width, yPos + 2);
  };

  // Header
  addCenteredText("AFFIDAVIT OF CASH GIFT", y, 16, "bold");
  y += 20;
  addCenteredText("(For Affordable Housing Income Verification)", y, 10);
  y += 40;

  // State/County line
  addText("STATE OF PENNSYLVANIA", margin, y, 10, "bold");
  y += 15;
  addText("COUNTY OF PHILADELPHIA", margin, y, 10, "bold");
  y += 30;

  // Affiant Information Section
  doc.setDrawColor(0);
  doc.setLineWidth(1);
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;
  addText("SECTION 1: GIFT DONOR INFORMATION", margin, y, 11, "bold");
  y += 25;

  // Donor details
  addText("I,", margin, y, 10);
  addText(giftSource.giftGiver || "Rosa Martinez", margin + 20, y, 10, "bold");
  drawUnderline(margin + 15, y, 200);
  addText(", being of legal age and duly sworn, do hereby", margin + 220, y, 10);
  y += 14;
  addText("state and affirm the following:", margin, y, 10);
  y += 25;

  addText("Address:", margin, y, 10, "bold");
  addText("245 Oak Street, Philadelphia, PA 19148", margin + 55, y, 10);
  drawUnderline(margin + 50, y, 250);
  y += 20;

  addText("Phone:", margin, y, 10, "bold");
  addText("(215) 555-0147", margin + 45, y, 10);
  drawUnderline(margin + 40, y, 120);

  addText("Relationship to Recipient:", margin + 200, y, 10, "bold");
  addText(giftSource.giftGiverRelationship || "Mother", margin + 340, y, 10);
  drawUnderline(margin + 335, y, 120);
  y += 35;

  // Recipient Information Section
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;
  addText("SECTION 2: GIFT RECIPIENT INFORMATION", margin, y, 11, "bold");
  y += 25;

  addText("Recipient Name:", margin, y, 10, "bold");
  addText(recipient.name, margin + 95, y, 10);
  drawUnderline(margin + 90, y, 200);
  y += 20;

  addText("Address:", margin, y, 10, "bold");
  addText(`${data.address}, ${data.city}, ${data.state} ${data.zip}`, margin + 55, y, 10);
  drawUnderline(margin + 50, y, 350);
  y += 20;

  addText("Unit Number:", margin, y, 10, "bold");
  addText(data.unitNumber, margin + 80, y, 10);
  drawUnderline(margin + 75, y, 50);

  addText("Property:", margin + 180, y, 10, "bold");
  addText(data.propertyName, margin + 230, y, 10);
  drawUnderline(margin + 225, y, 200);
  y += 35;

  // Gift Details Section
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;
  addText("SECTION 3: GIFT DETAILS", margin, y, 11, "bold");
  y += 25;

  addText("I hereby affirm that I regularly provide cash gifts to the above-named recipient in the following manner:", margin, y, 10);
  y += 25;

  // Gift amount box
  doc.setFillColor(245, 245, 245);
  doc.rect(margin, y, pageWidth - 2 * margin, 80, "F");
  doc.rect(margin, y, pageWidth - 2 * margin, 80, "S");
  y += 20;

  addText("Amount per Gift:", margin + 15, y, 10, "bold");
  addText(`$${giftSource.monthlyAmount.toLocaleString()}.00`, margin + 110, y, 10);
  y += 20;

  addText("Frequency of Gifts:", margin + 15, y, 10, "bold");
  addText("Monthly", margin + 120, y, 10);
  y += 20;

  addText("Annual Total:", margin + 15, y, 10, "bold");
  addText(`$${giftSource.annualAmount.toLocaleString()}.00`, margin + 95, y, 10);

  addText("Duration:", margin + 250, y, 10, "bold");
  addText("Ongoing (12+ months)", margin + 305, y, 10);
  y += 35;

  // Purpose of Gift
  addText("Purpose of Gift:", margin, y, 10, "bold");
  y += 15;
  const purpose = "To assist with general living expenses including rent, utilities, and household necessities.";
  const purposeLines = doc.splitTextToSize(purpose, pageWidth - 2 * margin - 20);
  doc.setFontSize(10);
  doc.text(purposeLines, margin + 10, y);
  y += purposeLines.length * 14 + 20;

  // Affirmations Section
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;
  addText("SECTION 4: AFFIRMATIONS", margin, y, 11, "bold");
  y += 20;

  const affirmations = [
    "I have provided these gifts voluntarily and without expectation of repayment.",
    "I intend to continue providing these gifts for the foreseeable future.",
    "These gifts are not loans and do not create any debt obligation.",
    "I have adequate financial resources to continue providing these gifts.",
    "The information provided in this affidavit is true and accurate to the best of my knowledge.",
  ];

  affirmations.forEach((affirmation, index) => {
    doc.setFillColor(0, 0, 0);
    doc.circle(margin + 5, y - 3, 2, "F");
    const affLines = doc.splitTextToSize(affirmation, pageWidth - 2 * margin - 20);
    doc.setFontSize(10);
    doc.text(affLines, margin + 15, y);
    y += affLines.length * 14 + 8;
  });
  y += 15;

  // Signature Section
  doc.line(margin, y, pageWidth - margin, y);
  y += 20;
  addText("SECTION 5: SIGNATURE AND NOTARIZATION", margin, y, 11, "bold");
  y += 30;

  addText("I declare under penalty of perjury that the foregoing is true and correct.", margin, y, 10);
  y += 30;

  // Signature lines
  doc.line(margin, y, margin + 200, y);
  addText("Signature of Affiant (Gift Donor)", margin, y + 15, 9);

  doc.line(margin + 300, y, margin + 420, y);
  addText("Date", margin + 300, y + 15, 9);
  y += 40;

  // Print name
  addText("Printed Name:", margin, y, 9);
  doc.line(margin + 75, y, margin + 250, y);
  y += 35;

  // Notary Section
  doc.setFillColor(250, 250, 250);
  doc.rect(margin, y, pageWidth - 2 * margin, 100, "F");
  doc.rect(margin, y, pageWidth - 2 * margin, 100, "S");
  y += 20;

  addText("NOTARY PUBLIC", margin + 10, y, 10, "bold");
  y += 20;

  addText("Subscribed and sworn to before me this _____ day of _______________, 20___.", margin + 10, y, 9);
  y += 30;

  doc.line(margin + 10, y, margin + 180, y);
  addText("Notary Public Signature", margin + 10, y + 12, 8);

  doc.line(margin + 250, y, margin + 400, y);
  addText("Commission Expiration Date", margin + 250, y + 12, 8);
  y += 25;

  addText("[NOTARY SEAL]", margin + 420, y, 8);

  // Footer
  y = doc.internal.pageSize.getHeight() - 40;
  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text("This affidavit is required for affordable housing income verification purposes.", margin, y);
  doc.text(`Form Generated: ${new Date().toLocaleDateString()}`, pageWidth - margin - 120, y);
  y += 10;
  doc.text("False statements may result in denial of housing assistance and/or criminal prosecution.", margin, y);

  return doc.output("blob");
}
