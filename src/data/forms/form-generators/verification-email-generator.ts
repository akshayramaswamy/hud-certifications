// Verification Email Correspondence Generator
// Uses jsPDF to generate professionally formatted email thread PDFs

import { jsPDF } from "jspdf";
import { allVerifications, EmailMessage } from "@/data/verification-data";

export interface EmailCorrespondenceConfig {
  verificationId: string;
  title: string;
}

export async function generateEmailCorrespondencePdf(config: EmailCorrespondenceConfig): Promise<Blob> {
  const verification = allVerifications.find(v => v.id === config.verificationId);
  if (!verification) {
    throw new Error(`Verification not found: ${config.verificationId}`);
  }

  if (!verification.emailThread || verification.emailThread.length === 0) {
    throw new Error(`No email thread found for verification: ${config.verificationId}`);
  }

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 50;
  let y = 50;

  // Helper functions
  const addText = (text: string, x: number, yPos: number, size: number = 10, style: "normal" | "bold" = "normal") => {
    doc.setFontSize(size);
    doc.setFont("helvetica", style);
    doc.text(text, x, yPos);
  };

  const checkNewPage = (requiredSpace: number) => {
    if (y + requiredSpace > pageHeight - 50) {
      doc.addPage();
      y = 50;
      return true;
    }
    return false;
  };

  // Header with letterhead style
  doc.setFillColor(59, 130, 246); // Blue
  doc.rect(0, 0, pageWidth, 70, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("Email Correspondence Record", margin, 35);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`${verification.title} - ${verification.applicant}`, margin, 52);

  doc.setTextColor(0, 0, 0);
  y = 90;

  // Verification summary box
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, pageWidth - 2 * margin, 70, 3, 3, "F");
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, pageWidth - 2 * margin, 70, 3, 3, "S");

  y += 18;
  addText("Verification Details", margin + 15, y, 11, "bold");
  y += 18;

  doc.setTextColor(100, 116, 139);
  addText("Applicant:", margin + 15, y, 9);
  doc.setTextColor(0, 0, 0);
  addText(verification.applicant, margin + 80, y, 9);

  addText("Source:", margin + 250, y, 9);
  doc.setTextColor(0, 0, 0);
  addText(verification.source, margin + 300, y, 9);
  y += 15;

  doc.setTextColor(100, 116, 139);
  addText("Type:", margin + 15, y, 9);
  doc.setTextColor(0, 0, 0);
  addText(verification.type, margin + 80, y, 9);

  addText("Status:", margin + 250, y, 9);
  if (verification.status === "Received") {
    doc.setTextColor(34, 197, 94);
  } else {
    doc.setTextColor(245, 158, 11);
  }
  addText(verification.status, margin + 300, y, 9, "bold");
  doc.setTextColor(0, 0, 0);

  y += 45;

  // Email thread
  addText("Email Thread", margin, y, 12, "bold");
  addText(`${verification.emailThread.length} message${verification.emailThread.length !== 1 ? 's' : ''}`, pageWidth - margin - 80, y, 9);
  y += 25;

  // Render each email
  verification.emailThread.forEach((email, idx) => {
    checkNewPage(180);

    // Email container
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(1);

    // Calculate email height based on body content
    const bodyLines = doc.splitTextToSize(email.body, pageWidth - 2 * margin - 40);
    const emailHeight = 85 + bodyLines.length * 12;

    checkNewPage(emailHeight + 20);

    doc.roundedRect(margin, y, pageWidth - 2 * margin, emailHeight, 4, 4, "FD");

    // Email number badge
    doc.setFillColor(59, 130, 246);
    doc.circle(margin + 18, y + 25, 12, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(`${idx + 1}`, margin + 14 + (idx >= 9 ? 0 : 2), y + 29);
    doc.setTextColor(0, 0, 0);

    // Email header
    const emailY = y + 18;

    // From line
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("From:", margin + 40, emailY);
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "bold");
    doc.text(email.from, margin + 75, emailY);

    // Date (right-aligned)
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 116, 139);
    const dateWidth = doc.getStringUnitWidth(email.date) * 9 / doc.internal.scaleFactor;
    doc.text(email.date, pageWidth - margin - dateWidth - 15, emailY);

    // To line
    doc.setTextColor(100, 116, 139);
    doc.text("To:", margin + 40, emailY + 14);
    doc.setTextColor(0, 0, 0);
    doc.text(email.to, margin + 75, emailY + 14);

    // Subject line
    doc.setTextColor(100, 116, 139);
    doc.text("Subject:", margin + 40, emailY + 28);
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "bold");
    const subjectLines = doc.splitTextToSize(email.subject, pageWidth - 2 * margin - 130);
    doc.text(subjectLines[0], margin + 85, emailY + 28);
    doc.setFont("helvetica", "normal");

    // Divider line
    doc.setDrawColor(226, 232, 240);
    doc.line(margin + 15, emailY + 42, pageWidth - margin - 15, emailY + 42);

    // Email body
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    doc.text(bodyLines, margin + 20, emailY + 58);

    y += emailHeight + 15;
  });

  // Footer
  y = pageHeight - 40;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 15;
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated: ${new Date().toLocaleDateString()}`, margin, y);
  doc.text("Compliance Documentation", pageWidth - margin - 120, y);

  return doc.output("blob");
}

// Pre-configured generators for specific verifications
export async function generateVOECorrespondenceRiccardo(): Promise<Blob> {
  return generateEmailCorrespondencePdf({
    verificationId: "voe-riccardo",
    title: "VOE Email Correspondence - Riccardo Garcia",
  });
}

export async function generateVOECorrespondenceMaria(): Promise<Blob> {
  return generateEmailCorrespondencePdf({
    verificationId: "voe-maria",
    title: "VOE Email Correspondence - Maria Garcia",
  });
}

export async function generateGiftCorrespondenceMaria(): Promise<Blob> {
  return generateEmailCorrespondencePdf({
    verificationId: "gift-letter-maria",
    title: "Gift Letter Email Correspondence - Maria Garcia",
  });
}
