import { CertificationStatus } from "@/types/certification";
import { cn } from "@/lib/utils";

interface CertificationStatusBadgeProps {
  status: CertificationStatus;
}

const statusStyles: Record<CertificationStatus, string> = {
  "Not Started": "bg-[#F3F4F6] text-[#6B7280]",
  "Certification Started": "bg-[#FEF3C7] text-[#92400E]",
  "Submitted": "bg-[#EDE9FE] text-[#5627ba]",
  "Approved": "bg-[#D1FAE5] text-[#065F46]",
  "Needs Correction": "bg-[#FEE2E2] text-[#991B1B]",
  "TRACS Pending": "bg-[#FEF9C3] text-[#854D0E]",
  "TRACS Accepted": "bg-[#DCFCE7] text-[#166534]",
  "TRACS Error": "bg-[#FEE2E2] text-[#991B1B]",
};

const statusLabels: Record<CertificationStatus, string> = {
  "Not Started": "Not Started",
  "Certification Started": "In Progress",
  "Submitted": "Submitted",
  "Approved": "Approved",
  "Needs Correction": "Needs Correction",
  "TRACS Pending": "TRACS Pending",
  "TRACS Accepted": "TRACS Accepted",
  "TRACS Error": "TRACS Error",
};

export const CertificationStatusBadge = ({ status }: CertificationStatusBadgeProps) => {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-1 text-xs font-normal whitespace-nowrap",
        statusStyles[status] ?? "bg-[#F3F4F6] text-[#6B7280]"
      )}
    >
      {statusLabels[status] ?? status}
    </span>
  );
};
