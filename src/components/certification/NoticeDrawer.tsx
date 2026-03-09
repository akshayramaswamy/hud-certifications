import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Mail, Calendar, User, Building } from "lucide-react";

interface NoticeDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notice: { type: string; sentDate: string } | null;
  buildingName: string;
  unitNumber: string;
  tenantName: string;
  effectiveDate: string;
}

const getNoticeContent = (
  type: string,
  tenantName: string,
  buildingName: string,
  unitNumber: string,
  effectiveDate: string,
  sentDate: string
) => {
  const urgencyMap: Record<string, { label: string; subject: string; tone: string; daysRemaining: string }> = {
    "120d": {
      label: "120 Day Reminder",
      subject: "Upcoming Annual Recertification — Action Required",
      tone: "informational",
      daysRemaining: "120 days",
    },
    "90d": {
      label: "90 Day Reminder",
      subject: "Annual Recertification Reminder — Documents Needed",
      tone: "reminder",
      daysRemaining: "90 days",
    },
    "60d": {
      label: "60 Day Reminder",
      subject: "Important: Recertification Deadline Approaching",
      tone: "urgent",
      daysRemaining: "60 days",
    },
    "30d": {
      label: "30 Day Final Notice",
      subject: "FINAL NOTICE: Immediate Action Required — Recertification",
      tone: "final",
      daysRemaining: "30 days",
    },
  };

  const config = urgencyMap[type] || urgencyMap["120d"];

  const openingMap: Record<string, string> = {
    informational: `This letter serves as advance notice that your annual recertification for your unit at ${buildingName} is approaching. Per HUD Handbook 4350.3 and your Section 8 Project-Based Rental Assistance (PBRA) lease, all residents must complete an annual recertification to verify continued eligibility.`,
    reminder: `This is a reminder that your annual recertification for your unit at ${buildingName} is due soon. We have not yet received your completed recertification documentation. Please take action promptly to avoid any disruption to your housing.`,
    urgent: `This is an important notice regarding your upcoming recertification deadline. We have not received your required documentation and your recertification effective date is approaching. Immediate action is needed to maintain your housing eligibility.`,
    final: `THIS IS A FINAL NOTICE. Your recertification deadline is imminent and we have not received your required documentation. Failure to complete recertification may result in serious consequences including potential lease termination and loss of Section 8 PBRA housing assistance.`,
  };

  const closingMap: Record<string, string> = {
    informational: "We appreciate your prompt attention to this matter. Early submission helps ensure a smooth recertification process for everyone.",
    reminder: "Please prioritize submitting your documentation as soon as possible. If you have already submitted your documents, please disregard this notice.",
    urgent: "Time is running out. Please contact our office immediately if you are having difficulty gathering the required documents. We may be able to assist you.",
    final: "This is your final notice before administrative action may be taken. Contact our office immediately at (215) 555-0100 to discuss your options. Failure to respond may result in initiation of lease termination proceedings.",
  };

  return {
    label: config.label,
    subject: config.subject,
    daysRemaining: config.daysRemaining,
    opening: openingMap[config.tone],
    closing: closingMap[config.tone],
    isFinal: config.tone === "final",
    sentDate,
    effectiveDate,
    tenantName,
    buildingName,
    unitNumber,
  };
};

const NoticeDrawer = ({
  open,
  onOpenChange,
  notice,
  buildingName,
  unitNumber,
  tenantName,
  effectiveDate,
}: NoticeDrawerProps) => {
  if (!notice) return null;

  const content = getNoticeContent(
    notice.type,
    tenantName,
    buildingName,
    unitNumber,
    effectiveDate,
    notice.sentDate
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[520px] sm:max-w-[520px] overflow-y-auto p-0">
        <SheetHeader className="border-b border-border px-6 py-4">
          <SheetTitle className="text-base font-semibold">{content.label}</SheetTitle>
        </SheetHeader>

        <div className="px-6 py-5 space-y-5">
          {/* Email Header */}
          <div className="rounded-lg border border-border bg-[#f9f9fb] p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-[#838385] w-14 shrink-0">From:</span>
              <span className="text-foreground">{buildingName} Management Office</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-[#838385] w-14 shrink-0">To:</span>
              <span className="text-foreground">{tenantName}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-[#838385] w-14 shrink-0">Subject:</span>
              <span className="text-foreground font-medium">{content.subject}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-[#838385] w-14 shrink-0">Date:</span>
              <span className="text-foreground">{content.sentDate}</span>
            </div>
          </div>

          {/* Key Details */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2 rounded border border-border p-3">
              <User className="h-4 w-4 text-[#838385]" />
              <div>
                <p className="text-[10px] uppercase tracking-wide text-[#838385]">Tenant</p>
                <p className="text-xs font-medium text-foreground">{tenantName}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded border border-border p-3">
              <Building className="h-4 w-4 text-[#838385]" />
              <div>
                <p className="text-[10px] uppercase tracking-wide text-[#838385]">Unit</p>
                <p className="text-xs font-medium text-foreground">{buildingName}, Unit {unitNumber}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded border border-border p-3">
              <Calendar className="h-4 w-4 text-[#838385]" />
              <div>
                <p className="text-[10px] uppercase tracking-wide text-[#838385]">Effective Date</p>
                <p className="text-xs font-medium text-foreground">{effectiveDate}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded border border-border p-3">
              <Mail className="h-4 w-4 text-[#838385]" />
              <div>
                <p className="text-[10px] uppercase tracking-wide text-[#838385]">Sent</p>
                <p className="text-xs font-medium text-foreground">{content.sentDate}</p>
              </div>
            </div>
          </div>

          {content.isFinal && (
            <div className="rounded border border-red-200 bg-red-50 p-3">
              <p className="text-xs font-semibold text-red-700">FINAL NOTICE — Immediate response required</p>
              <p className="text-xs text-red-600 mt-1">Deadline: {content.daysRemaining} from notice date</p>
            </div>
          )}

          {/* Email Body */}
          <div className="space-y-4 text-sm leading-relaxed text-foreground">
            <p>Dear {tenantName},</p>

            <p>{content.opening}</p>

            <div>
              <p className="font-medium mb-1">Recertification Details:</p>
              <ul className="list-disc pl-5 space-y-1 text-sm">
                <li>Property: {buildingName}</li>
                <li>Unit: {unitNumber}</li>
                <li>Recertification Effective Date: {effectiveDate}</li>
                <li>Time Remaining: {content.daysRemaining}</li>
              </ul>
            </div>

            <div>
              <p className="font-medium mb-1">Required Documents:</p>
              <ul className="list-disc pl-5 space-y-1 text-sm">
                <li><span className="font-medium">Income Verification</span> — Recent pay stubs (last 2 months), employer verification letter (VOE), or Social Security award letter for all household members with income</li>
                <li><span className="font-medium">Asset Documentation</span> — Current bank statements (all pages) for all accounts, including savings, checking, and investment accounts</li>
                <li><span className="font-medium">Household Composition</span> — Updated household composition form listing all current occupants</li>
                <li><span className="font-medium">Signed Consent Forms</span> — Authorization for release of information for each adult household member (HUD Form 9887/9887-A)</li>
              </ul>
            </div>

            <div>
              <p className="font-medium mb-1">Non-Compliance Consequences:</p>
              <p className="text-sm">
                Failure to complete the recertification process by the effective date may result in:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-sm">
                <li>Rent adjustment to market rate</li>
                <li>Termination of Section 8 PBRA housing assistance (HAP contract)</li>
                <li>Potential initiation of lease termination proceedings</li>
                <li>Impact on the property's HAP contract compliance with HUD</li>
              </ul>
            </div>

            <p>{content.closing}</p>

            <div className="pt-2 border-t border-border">
              <p>Sincerely,</p>
              <p className="font-medium mt-1">{buildingName} Management Office</p>
              <p className="text-[#838385] text-xs mt-1">
                Phone: (215) 555-0100 | Email: management@{buildingName.toLowerCase().replace(/\s+/g, "")}.com
              </p>
              <p className="text-[#838385] text-xs">
                Office Hours: Monday–Friday, 9:00 AM – 5:00 PM
              </p>
            </div>

            <div className="rounded bg-[#f5f5f7] p-3 text-xs text-[#838385]">
              This notice is generated pursuant to HUD Handbook 4350.3, Section 7 — Project-Based Rental Assistance (PBRA) recertification requirements.
              Annual recertification is mandated for all Section 8 PBRA units to verify continued income eligibility and HAP contract compliance.
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default NoticeDrawer;
