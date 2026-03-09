// Gift Letter Form Generator
// Uses jsPDF to generate signed and notarized gift letter affidavits

import { jsPDF } from "jspdf";

export interface GiftLetterFormData {
  donorName: string;
  donorAddress: string;
  donorPhone: string;
  donorRelationship: string;
  recipientName: string;
  recipientAddress: string;
  giftAmount: number;
  giftFrequency: "Monthly" | "Annual" | "One-time";
  giftPurpose: string;
  signatureDate: string;
  notaryName: string;
  notaryCommissionExpires: string;
  notaryState: string;
  notaryCounty: string;
}

export async function generateGiftLetterForm(data: GiftLetterFormData): Promise<Blob> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 50;
  let y = 40;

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

  // Title
  addCenteredText("GIFT LETTER AFFIDAVIT", y, 18, "bold");
  y += 20;
  addCenteredText("(For Housing Program Compliance)", y, 10);
  y += 35;

  // State and County line
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(`STATE OF ${data.notaryState.toUpperCase()}`, margin, y);
  y += 15;
  doc.text(`COUNTY OF ${data.notaryCounty.toUpperCase()}`, margin, y);
  y += 30;

  // Affidavit body
  const affidavitIntro = `I, ${data.donorName}, being duly sworn, depose and state as follows:`;
  doc.setFontSize(11);
  doc.text(affidavitIntro, margin, y);
  y += 30;

  // Numbered paragraphs
  const paragraphs = [
    `I am the ${data.donorRelationship.toLowerCase()} of ${data.recipientName}, who resides at ${data.recipientAddress}.`,
    `I have been providing ${data.giftFrequency.toLowerCase()} monetary gifts to ${data.recipientName} in the amount of $${data.giftAmount.toLocaleString()} for the purpose of ${data.giftPurpose.toLowerCase()}.`,
    `These gifts are given freely without any expectation of repayment. This money is not a loan and does not need to be repaid under any circumstances.`,
    `I have sufficient resources to provide these gifts without adversely affecting my own financial situation.`,
    `I understand this affidavit is being provided for housing program eligibility verification and that any false statements may be subject to legal penalties.`,
  ];

  paragraphs.forEach((para, idx) => {
    const paraLines = doc.splitTextToSize(`${idx + 1}. ${para}`, pageWidth - 2 * margin - 20);
    doc.text(paraLines, margin + 20, y);
    y += paraLines.length * 14 + 12;
  });

  y += 10;

  // Donor Information Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, pageWidth - 2 * margin, 80, 3, 3, "FD");
  y += 18;

  addText("DONOR INFORMATION", margin + 15, y, 10, "bold");
  y += 18;

  doc.setFontSize(9);
  addText(`Name: ${data.donorName}`, margin + 15, y);
  addText(`Phone: ${data.donorPhone}`, margin + 300, y);
  y += 14;
  addText(`Address: ${data.donorAddress}`, margin + 15, y);
  y += 14;
  addText(`Relationship to Recipient: ${data.donorRelationship}`, margin + 15, y);

  y += 50;

  // Signature section
  addText("DONOR SIGNATURE", margin, y, 10, "bold");
  y += 30;

  // Draw signature line
  doc.setDrawColor(0);
  doc.setLineWidth(0.5);
  doc.line(margin, y + 20, margin + 250, y + 20);

  // Add simulated signature
  doc.setFontSize(16);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(0, 0, 139);
  doc.text(data.donorName, margin + 20, y + 15);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "normal");

  addText("Donor Signature", margin, y + 35, 8);

  // Date line
  doc.line(margin + 300, y + 20, margin + 450, y + 20);
  doc.setFontSize(10);
  doc.text(data.signatureDate, margin + 310, y + 15);
  addText("Date", margin + 300, y + 35, 8);

  y += 60;

  // Notary Section
  doc.setFillColor(255, 253, 234);
  doc.setDrawColor(253, 230, 138);
  doc.setLineWidth(1);
  doc.roundedRect(margin, y, pageWidth - 2 * margin, 180, 4, 4, "FD");

  y += 20;
  addCenteredText("NOTARY PUBLIC ACKNOWLEDGMENT", y, 11, "bold");
  y += 25;

  const notaryText = `On this ${formatDateForNotary(data.signatureDate)}, before me, ${data.notaryName}, a Notary Public in and for the State of ${data.notaryState}, personally appeared ${data.donorName}, known to me (or proved to me on the basis of satisfactory evidence) to be the person whose name is subscribed to the within instrument and acknowledged to me that they executed the same in their authorized capacity, and that by their signature on the instrument the person, or the entity upon behalf of which the person acted, executed the instrument.`;

  const notaryLines = doc.splitTextToSize(notaryText, pageWidth - 2 * margin - 40);
  doc.setFontSize(9);
  doc.text(notaryLines, margin + 20, y);
  y += notaryLines.length * 11 + 20;

  // Notary signature
  doc.setDrawColor(0);
  doc.line(margin + 20, y + 15, margin + 200, y + 15);

  // Simulated notary signature
  doc.setFontSize(12);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(0, 0, 139);
  doc.text(data.notaryName, margin + 30, y + 10);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "normal");

  doc.setFontSize(8);
  doc.text("Notary Public Signature", margin + 20, y + 28);

  // Notary seal area (simulated)
  doc.setDrawColor(139, 69, 19);
  doc.setLineWidth(2);
  doc.circle(margin + 380, y + 5, 40, "S");
  doc.setFontSize(6);
  doc.setTextColor(139, 69, 19);

  const sealCenterX = margin + 380;
  doc.setFont("helvetica", "bold");
  doc.text("NOTARY PUBLIC", sealCenterX - 25, y - 15);
  doc.text(`STATE OF ${data.notaryState.toUpperCase()}`, sealCenterX - 30, y - 3);
  doc.setFont("helvetica", "normal");
  doc.text(data.notaryName, sealCenterX - 20, y + 9);
  doc.text(`Commission Expires:`, sealCenterX - 30, y + 18);
  doc.text(data.notaryCommissionExpires, sealCenterX - 22, y + 26);

  doc.setTextColor(0, 0, 0);
  y += 50;

  // Commission info
  doc.setFontSize(8);
  doc.text(`My Commission Expires: ${data.notaryCommissionExpires}`, margin + 20, y);

  // Footer
  y = doc.internal.pageSize.getHeight() - 50;
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 15;

  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  const footerText = "This affidavit is provided for housing program eligibility verification. Any false statements are subject to penalties under federal and state law.";
  const footerLines = doc.splitTextToSize(footerText, pageWidth - 2 * margin);
  doc.text(footerLines, margin, y);

  doc.text(`Document ID: GL-${Date.now().toString(36).toUpperCase()}`, pageWidth - margin - 130, y + 20);

  return doc.output("blob");
}

function formatDateForNotary(dateStr: string): string {
  // Parse date like "January 20, 2025"
  const date = new Date(dateStr);
  const day = date.getDate();
  const month = date.toLocaleString('en-US', { month: 'long' });
  const year = date.getFullYear();

  // Get ordinal suffix
  const ordinal = (d: number) => {
    if (d > 3 && d < 21) return 'th';
    switch (d % 10) {
      case 1: return 'st';
      case 2: return 'nd';
      case 3: return 'rd';
      default: return 'th';
    }
  };

  return `${day}${ordinal(day)} day of ${month}, ${year}`;
}

// Pre-configured generator for Maria's Gift Letter from Rosa Martinez
export async function generateGiftLetterMaria(): Promise<Blob> {
  return generateGiftLetterForm({
    donorName: "Rosa Martinez",
    donorAddress: "456 Oak Street, Philadelphia, PA 19103",
    donorPhone: "(215) 555-0198",
    donorRelationship: "Mother",
    recipientName: "Maria Garcia",
    recipientAddress: "215 Riverside Commons, Philadelphia, PA 19123",
    giftAmount: 300,
    giftFrequency: "Monthly",
    giftPurpose: "general living expenses and household support",
    signatureDate: "January 20, 2025",
    notaryName: "Patricia Chen",
    notaryCommissionExpires: "March 15, 2027",
    notaryState: "Pennsylvania",
    notaryCounty: "Philadelphia",
  });
}
