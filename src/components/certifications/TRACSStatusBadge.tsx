import { TRACSStatus } from "@/types/certification";
import { cn } from "@/lib/utils";

interface TRACSStatusBadgeProps {
  status: TRACSStatus;
}

const tracsStatusStyles: Record<TRACSStatus, string> = {
  "Accepted": "bg-[#DCFCE7] text-[#166534]",
  "Pending": "bg-[#FEF9C3] text-[#854D0E]",
  "Error": "bg-[#FEE2E2] text-[#991B1B]",
  "Not Submitted": "bg-[#F3F4F6] text-[#6B7280]",
  "Resubmitted": "bg-[#DBEAFE] text-[#1D4ED8]",
};

const tracsStatusDotStyles: Record<TRACSStatus, string> = {
  "Accepted": "bg-[#16A34A]",
  "Pending": "bg-[#D97706]",
  "Error": "bg-[#DC2626]",
  "Not Submitted": "bg-[#9CA3AF]",
  "Resubmitted": "bg-[#2563EB]",
};

export const TRACSStatusBadge = ({ status }: TRACSStatusBadgeProps) => {
  const badgeStyle = tracsStatusStyles[status] ?? "bg-[#F3F4F6] text-[#6B7280]";
  const dotStyle = tracsStatusDotStyles[status] ?? "bg-[#9CA3AF]";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-normal whitespace-nowrap",
        badgeStyle
      )}
    >
      <span className={cn("h-1.5 w-1.5 flex-shrink-0 rounded-full", dotStyle)} />
      {status}
    </span>
  );
};
