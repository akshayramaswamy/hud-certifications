import { CertificationType } from "@/types/certification";
import { cn } from "@/lib/utils";

interface CertificationTypeBadgeProps {
  type: CertificationType;
}

const typeStyles: Record<CertificationType, string> = {
  "Move-In Certification": "bg-[#DCFCE7] text-[#166534]",
  "Annual Recertification": "bg-[#EDE9FE] text-[#5627ba]",
  "Interim Recertification": "bg-[#FEF3C7] text-[#92400E]",
  "Move-Out/Termination": "bg-[#FEE2E2] text-[#991B1B]",
  "Gross Rent Change": "bg-[#E0F2FE] text-[#0369A1]",
};

const typeLabels: Record<CertificationType, string> = {
  "Move-In Certification": "Move-In",
  "Annual Recertification": "Annual Recert",
  "Interim Recertification": "Interim Recert",
  "Move-Out/Termination": "Move-Out",
  "Gross Rent Change": "Gross Rent Chg",
};

export const CertificationTypeBadge = ({ type }: CertificationTypeBadgeProps) => {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        typeStyles[type] ?? "bg-[#F3F4F6] text-[#6B7280]"
      )}
    >
      {typeLabels[type] ?? type}
    </span>
  );
};
