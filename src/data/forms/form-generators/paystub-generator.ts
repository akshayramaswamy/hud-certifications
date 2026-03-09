// Pay Stub Form Generator
// Uses jsPDF to generate pay stub documents

import { jsPDF } from "jspdf";
import { HouseholdData, IncomeSource } from "../form-types";

interface PaystubData {
  employeeName: string;
  employeeAddress: string;
  employerName: string;
  employerAddress: string;
  payPeriodStart: string;
  payPeriodEnd: string;
  payDate: string;
  hourlyRate?: number;
  hoursWorked?: number;
  grossPay: number;
  federalTax: number;
  stateTax: number;
  socialSecurity: number;
  medicare: number;
  otherDeductions: number;
  netPay: number;
  ytdGross: number;
  ytdNet: number;
  checkNumber: string;
}

function generatePaystubData(
  data: HouseholdData,
  incomeSource: IncomeSource,
  payPeriodIndex: number
): PaystubData {
  // Calculate bi-weekly gross
  const biWeeklyGross = incomeSource.annualAmount / 26;
  const grossPay = Math.round(biWeeklyGross * 100) / 100;

  // Estimate deductions
  const federalTax = Math.round(grossPay * 0.12 * 100) / 100;
  const stateTax = Math.round(grossPay * 0.0307 * 100) / 100; // PA flat rate
  const socialSecurity = Math.round(grossPay * 0.062 * 100) / 100;
  const medicare = Math.round(grossPay * 0.0145 * 100) / 100;
  const otherDeductions = Math.round(grossPay * 0.02 * 100) / 100; // health insurance, etc.
  const netPay = Math.round((grossPay - federalTax - stateTax - socialSecurity - medicare - otherDeductions) * 100) / 100;

  // Calculate pay period dates (going back from current)
  const today = new Date();
  const payPeriodsBack = payPeriodIndex; // 0 = most recent, 1 = previous, etc.

  const payDate = new Date(today);
  payDate.setDate(payDate.getDate() - (payPeriodsBack * 14));

  const periodEnd = new Date(payDate);
  periodEnd.setDate(periodEnd.getDate() - 3); // Pay date is 3 days after period end

  const periodStart = new Date(periodEnd);
  periodStart.setDate(periodStart.getDate() - 13);

  // Calculate YTD (approximate based on months elapsed)
  const monthsElapsed = payDate.getMonth() + 1;
  const periodsElapsed = Math.ceil(monthsElapsed * 2.17); // ~26 periods per year
  const ytdGross = Math.round(grossPay * periodsElapsed * 100) / 100;
  const ytdNet = Math.round(netPay * periodsElapsed * 100) / 100;

  const formatDate = (d: Date) => {
    return `${(d.getMonth() + 1).toString().padStart(2, "0")}/${d.getDate().toString().padStart(2, "0")}/${d.getFullYear()}`;
  };

  return {
    employeeName: incomeSource.memberName,
    employeeAddress: `${data.address}, ${data.city}, ${data.state} ${data.zip}`,
    employerName: incomeSource.employer || incomeSource.source,
    employerAddress: "1400 JFK Blvd, Philadelphia, PA 19107",
    payPeriodStart: formatDate(periodStart),
    payPeriodEnd: formatDate(periodEnd),
    payDate: formatDate(payDate),
    hourlyRate: incomeSource.annualAmount / 2080, // Assuming 40hr/week
    hoursWorked: 80,
    grossPay,
    federalTax,
    stateTax,
    socialSecurity,
    medicare,
    otherDeductions,
    netPay,
    ytdGross,
    ytdNet,
    checkNumber: `${15000 + payPeriodIndex + Math.floor(Math.random() * 100)}`,
  };
}

export async function generatePaystubForm(
  data: HouseholdData,
  payPeriodIndex: number = 0
): Promise<Blob> {
  // Find employment income source
  const employmentSource = data.incomeSources.find(s => s.type === "employment");
  if (!employmentSource) {
    throw new Error("No employment income found for pay stub generation");
  }

  const paystubData = generatePaystubData(data, employmentSource, payPeriodIndex);

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "letter",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;
  let y = 40;

  // Helper functions
  const addText = (text: string, x: number, yPos: number, size: number = 10, style: "normal" | "bold" = "normal") => {
    doc.setFontSize(size);
    doc.setFont("helvetica", style);
    doc.text(text, x, yPos);
  };

  const drawLine = (x1: number, y1: number, x2: number, y2: number, width: number = 0.5) => {
    doc.setLineWidth(width);
    doc.line(x1, y1, x2, y2);
  };

  // Company Header
  doc.setFillColor(0, 51, 102); // Dark blue
  doc.rect(margin, y, pageWidth - 2 * margin, 50, "F");
  y += 25;

  doc.setTextColor(255, 255, 255);
  addText(paystubData.employerName.toUpperCase(), margin + 15, y, 16, "bold");
  y += 15;
  addText(paystubData.employerAddress, margin + 15, y, 9);
  doc.setTextColor(0, 0, 0);
  y += 40;

  // Pay Statement Title
  addText("EARNINGS STATEMENT", pageWidth / 2 - 60, y, 12, "bold");
  y += 25;

  // Employee and Pay Period Info Box
  doc.setDrawColor(200, 200, 200);
  doc.rect(margin, y, (pageWidth - 2 * margin) / 2 - 10, 70, "S");
  doc.rect(margin + (pageWidth - 2 * margin) / 2 + 10, y, (pageWidth - 2 * margin) / 2 - 10, 70, "S");

  // Employee Info (left box)
  addText("EMPLOYEE INFORMATION", margin + 10, y + 15, 8, "bold");
  addText(paystubData.employeeName, margin + 10, y + 30, 10);
  const addrLines = doc.splitTextToSize(paystubData.employeeAddress, 200);
  doc.setFontSize(9);
  doc.text(addrLines, margin + 10, y + 42);

  // Pay Period Info (right box)
  const rightBoxX = margin + (pageWidth - 2 * margin) / 2 + 20;
  addText("PAY PERIOD INFORMATION", rightBoxX, y + 15, 8, "bold");
  addText(`Pay Period: ${paystubData.payPeriodStart} - ${paystubData.payPeriodEnd}`, rightBoxX, y + 30, 9);
  addText(`Pay Date: ${paystubData.payDate}`, rightBoxX, y + 45, 9);
  addText(`Check #: ${paystubData.checkNumber}`, rightBoxX, y + 60, 9);

  y += 85;

  // Earnings Section
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, y, pageWidth - 2 * margin, 20, "F");
  y += 14;
  addText("EARNINGS", margin + 10, y, 10, "bold");
  addText("RATE", margin + 200, y, 10, "bold");
  addText("HOURS", margin + 280, y, 10, "bold");
  addText("CURRENT", margin + 360, y, 10, "bold");
  addText("YTD", margin + 450, y, 10, "bold");
  y += 16;

  // Regular earnings row
  doc.rect(margin, y - 10, pageWidth - 2 * margin, 20, "S");
  addText("Regular Pay", margin + 10, y + 2, 9);
  addText(`$${(paystubData.hourlyRate || 0).toFixed(2)}/hr`, margin + 200, y + 2, 9);
  addText(String(paystubData.hoursWorked || 80), margin + 280, y + 2, 9);
  addText(`$${paystubData.grossPay.toFixed(2)}`, margin + 360, y + 2, 9);
  addText(`$${paystubData.ytdGross.toFixed(2)}`, margin + 450, y + 2, 9);
  y += 20;

  // Gross Pay row
  doc.setFillColor(230, 230, 230);
  doc.rect(margin, y - 10, pageWidth - 2 * margin, 20, "F");
  addText("GROSS PAY", margin + 10, y + 2, 9, "bold");
  addText(`$${paystubData.grossPay.toFixed(2)}`, margin + 360, y + 2, 9, "bold");
  addText(`$${paystubData.ytdGross.toFixed(2)}`, margin + 450, y + 2, 9, "bold");
  y += 30;

  // Deductions Section
  doc.setFillColor(240, 240, 240);
  doc.rect(margin, y, pageWidth - 2 * margin, 20, "F");
  y += 14;
  addText("DEDUCTIONS", margin + 10, y, 10, "bold");
  addText("CURRENT", margin + 360, y, 10, "bold");
  addText("YTD", margin + 450, y, 10, "bold");
  y += 16;

  // Deduction rows
  const deductions = [
    { name: "Federal Income Tax", amount: paystubData.federalTax },
    { name: "PA State Tax", amount: paystubData.stateTax },
    { name: "Social Security", amount: paystubData.socialSecurity },
    { name: "Medicare", amount: paystubData.medicare },
    { name: "Health Insurance", amount: paystubData.otherDeductions },
  ];

  let totalDeductions = 0;
  deductions.forEach((ded, index) => {
    totalDeductions += ded.amount;
    const ytdDed = ded.amount * Math.ceil((new Date().getMonth() + 1) * 2.17);

    doc.rect(margin, y - 10, pageWidth - 2 * margin, 18, "S");
    addText(ded.name, margin + 10, y, 9);
    addText(`$${ded.amount.toFixed(2)}`, margin + 360, y, 9);
    addText(`$${ytdDed.toFixed(2)}`, margin + 450, y, 9);
    y += 18;
  });

  // Total Deductions row
  doc.setFillColor(230, 230, 230);
  doc.rect(margin, y - 10, pageWidth - 2 * margin, 20, "F");
  addText("TOTAL DEDUCTIONS", margin + 10, y + 2, 9, "bold");
  addText(`$${totalDeductions.toFixed(2)}`, margin + 360, y + 2, 9, "bold");
  const ytdTotalDed = totalDeductions * Math.ceil((new Date().getMonth() + 1) * 2.17);
  addText(`$${ytdTotalDed.toFixed(2)}`, margin + 450, y + 2, 9, "bold");
  y += 35;

  // Net Pay Section
  doc.setFillColor(0, 51, 102);
  doc.rect(margin, y, pageWidth - 2 * margin, 30, "F");
  y += 20;
  doc.setTextColor(255, 255, 255);
  addText("NET PAY", margin + 10, y, 12, "bold");
  addText(`$${paystubData.netPay.toFixed(2)}`, margin + 350, y, 14, "bold");
  addText(`YTD: $${paystubData.ytdNet.toFixed(2)}`, margin + 440, y, 10);
  doc.setTextColor(0, 0, 0);
  y += 40;

  // Summary box
  doc.setDrawColor(150, 150, 150);
  doc.rect(margin, y, pageWidth - 2 * margin, 80, "S");
  y += 20;

  addText("PAY SUMMARY", margin + 10, y, 10, "bold");
  y += 20;

  addText("Gross Earnings:", margin + 10, y, 9);
  addText(`$${paystubData.grossPay.toFixed(2)}`, margin + 150, y, 9);
  addText("YTD Gross:", margin + 300, y, 9);
  addText(`$${paystubData.ytdGross.toFixed(2)}`, margin + 400, y, 9);
  y += 15;

  addText("Total Deductions:", margin + 10, y, 9);
  addText(`$${totalDeductions.toFixed(2)}`, margin + 150, y, 9);
  addText("YTD Deductions:", margin + 300, y, 9);
  addText(`$${ytdTotalDed.toFixed(2)}`, margin + 400, y, 9);
  y += 15;

  addText("Net Pay:", margin + 10, y, 9, "bold");
  addText(`$${paystubData.netPay.toFixed(2)}`, margin + 150, y, 9, "bold");
  addText("YTD Net:", margin + 300, y, 9, "bold");
  addText(`$${paystubData.ytdNet.toFixed(2)}`, margin + 400, y, 9, "bold");

  // Footer
  y = doc.internal.pageSize.getHeight() - 50;
  drawLine(margin, y, pageWidth - margin, y);
  y += 15;
  addText("This document is an official earnings statement.", margin, y, 8);
  y += 12;
  addText("For questions, contact Human Resources at (215) 686-1776", margin, y, 8);
  addText(`Generated: ${new Date().toLocaleDateString()}`, pageWidth - margin - 100, y, 8);

  return doc.output("blob");
}
