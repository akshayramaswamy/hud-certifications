// Verification of Employment (VOE) Form Generator
// Uses jsPDF to generate signed VOE forms for received verifications

import { jsPDF } from "jspdf";
import { allVerifications } from "@/data/verification-data";

export interface VOEFormData {
  employeeName: string;
  employeeSSN: string;
  employerName: string;
  employerAddress: string;
  employerPhone: string;
  position: string;
  startDate: string;
  employmentStatus: "Full-time" | "Part-time";
  annualSalary: number;
  hourlyRate?: number;
  hoursPerWeek?: number;
  supervisorName: string;
  supervisorTitle: string;
  signatureDate: string;
}

export async function generateVOEForm(data: VOEFormData): Promise<Blob> {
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

  const addFormField = (label: string, value: string, x: number, yPos: number, width: number = 200) => {
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100, 100, 100);
    doc.text(label, x, yPos);

    doc.setDrawColor(150, 150, 150);
    doc.line(x, yPos + 12, x + width, yPos + 12);

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(value, x + 5, yPos + 10);
  };

  // Title
  addCenteredText("VERIFICATION OF EMPLOYMENT", y, 16, "bold");
  y += 20;
  addCenteredText("(Third Party Verification Form)", y, 10);
  y += 35;

  // Form number and date
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text("Form VOE-2024", margin, y);
  doc.text(`Date Completed: ${data.signatureDate}`, pageWidth - margin - 120, y);
  doc.setTextColor(0, 0, 0);
  y += 25;

  // Section 1: Employee Information
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, y, pageWidth - 2 * margin, 22, "F");
  addText("SECTION 1: EMPLOYEE INFORMATION", margin + 10, y + 15, 10, "bold");
  y += 35;

  addFormField("Employee Name", data.employeeName, margin, y, 250);
  addFormField("Last 4 SSN", `XXX-XX-${data.employeeSSN}`, margin + 300, y, 150);
  y += 40;

  // Section 2: Employer Information
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, y, pageWidth - 2 * margin, 22, "F");
  addText("SECTION 2: EMPLOYER INFORMATION", margin + 10, y + 15, 10, "bold");
  y += 35;

  addFormField("Employer Name", data.employerName, margin, y, 300);
  y += 35;
  addFormField("Employer Address", data.employerAddress, margin, y, pageWidth - 2 * margin - 20);
  y += 35;
  addFormField("Employer Phone", data.employerPhone, margin, y, 200);
  y += 40;

  // Section 3: Employment Details
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, y, pageWidth - 2 * margin, 22, "F");
  addText("SECTION 3: EMPLOYMENT DETAILS", margin + 10, y + 15, 10, "bold");
  y += 35;

  addFormField("Position/Title", data.position, margin, y, 200);
  addFormField("Start Date", data.startDate, margin + 250, y, 120);
  addFormField("Status", data.employmentStatus, margin + 400, y, 100);
  y += 40;

  // Income details
  addText("Current Compensation:", margin, y, 10, "bold");
  y += 20;

  // Checkbox for salary
  doc.setDrawColor(0);
  doc.rect(margin + 10, y - 10, 12, 12, "S");
  if (data.annualSalary && !data.hourlyRate) {
    doc.setFont("helvetica", "bold");
    doc.text("X", margin + 13, y);
    doc.setFont("helvetica", "normal");
  }
  addText("Annual Salary:", margin + 30, y, 10);
  addText(`$${data.annualSalary.toLocaleString()}`, margin + 110, y, 10, "bold");

  // Checkbox for hourly
  doc.rect(margin + 250, y - 10, 12, 12, "S");
  if (data.hourlyRate) {
    doc.setFont("helvetica", "bold");
    doc.text("X", margin + 253, y);
    doc.setFont("helvetica", "normal");
  }
  addText("Hourly Rate:", margin + 270, y, 10);
  addText(data.hourlyRate ? `$${data.hourlyRate}/hr` : "N/A", margin + 340, y, 10);

  addText("Hours/Week:", margin + 400, y, 10);
  addText(data.hoursPerWeek ? `${data.hoursPerWeek}` : "N/A", margin + 470, y, 10);
  y += 40;

  // Section 4: Certification
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, y, pageWidth - 2 * margin, 22, "F");
  addText("SECTION 4: EMPLOYER CERTIFICATION", margin + 10, y + 15, 10, "bold");
  y += 35;

  const certText = "I certify that the above information is true and correct to the best of my knowledge. This information is provided for housing program compliance verification purposes.";
  const certLines = doc.splitTextToSize(certText, pageWidth - 2 * margin - 20);
  doc.setFontSize(9);
  doc.text(certLines, margin + 10, y);
  y += certLines.length * 12 + 25;

  // Signature area
  doc.setDrawColor(0);
  doc.setLineWidth(0.5);

  // Draw signature line
  doc.line(margin, y + 30, margin + 200, y + 30);
  addText("Authorized Signature", margin, y + 45, 8);

  // Add a simulated signature (cursive-style text)
  doc.setFontSize(14);
  doc.setFont("helvetica", "italic");
  doc.setTextColor(0, 0, 139); // Dark blue for signature
  doc.text(data.supervisorName, margin + 10, y + 25);
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "normal");

  // Print name and title
  doc.line(margin + 250, y + 30, margin + 450, y + 30);
  addText("Print Name & Title", margin + 250, y + 45, 8);
  doc.setFontSize(10);
  doc.text(`${data.supervisorName}, ${data.supervisorTitle}`, margin + 255, y + 25);

  y += 60;

  // Date
  doc.line(margin, y + 30, margin + 150, y + 30);
  addText("Date", margin, y + 45, 8);
  doc.setFontSize(10);
  doc.text(data.signatureDate, margin + 5, y + 25);

  // Company Stamp area
  doc.setDrawColor(150, 150, 150);
  doc.setLineDashPattern([3, 3], 0);
  doc.rect(margin + 250, y - 20, 150, 80, "S");
  doc.setLineDashPattern([], 0);
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  addText("COMPANY STAMP/SEAL", margin + 280, y + 25, 8);

  // Add a simulated stamp
  doc.setDrawColor(0, 51, 102);
  doc.setLineWidth(2);
  doc.circle(margin + 325, y + 20, 35, "S");
  doc.setFontSize(7);
  doc.setTextColor(0, 51, 102);
  addCenteredText(data.employerName.substring(0, 25), y + 10, 7, "bold");
  addCenteredText("OFFICIAL", y + 22, 6);
  addCenteredText("HR DEPARTMENT", y + 32, 6);

  doc.setTextColor(0, 0, 0);

  // Footer
  y = doc.internal.pageSize.getHeight() - 60;
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);
  y += 15;

  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  const footerText = "This form is confidential and should only be used for housing program eligibility verification. Falsification of this information may result in civil and/or criminal penalties.";
  const footerLines = doc.splitTextToSize(footerText, pageWidth - 2 * margin);
  doc.text(footerLines, margin, y);

  return doc.output("blob");
}

// Pre-configured generator for Riccardo's VOE (City of Philadelphia)
export async function generateVOERiccardo(): Promise<Blob> {
  return generateVOEForm({
    employeeName: "Riccardo Garcia",
    employeeSSN: "1234",
    employerName: "City of Philadelphia",
    employerAddress: "1401 John F Kennedy Blvd, Philadelphia, PA 19102",
    employerPhone: "(215) 686-1776",
    position: "Administrative Assistant",
    startDate: "March 15, 2018",
    employmentStatus: "Full-time",
    annualSalary: 42475,
    supervisorName: "Jennifer Williams",
    supervisorTitle: "HR Director",
    signatureDate: "January 8, 2025",
  });
}
