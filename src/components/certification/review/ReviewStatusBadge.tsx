// ReviewStatusBadge Component
// Displays the current review status with appropriate styling

import { ReviewStatus, reviewStatusLabels, reviewStatusColors } from "@/types/review";
import { Clock, AlertCircle, CheckCircle, FileEdit } from "lucide-react";

interface ReviewStatusBadgeProps {
  status: ReviewStatus;
  className?: string;
}

const statusIcons: Record<ReviewStatus, React.ReactNode> = {
  draft: <FileEdit className="h-3 w-3" />,
  in_review: <Clock className="h-3 w-3" />,
  changes_requested: <AlertCircle className="h-3 w-3" />,
  approved: <CheckCircle className="h-3 w-3" />,
};

const ReviewStatusBadge = ({
  status,
  className = "",
}: ReviewStatusBadgeProps) => {
  const colors = reviewStatusColors[status];
  const label = reviewStatusLabels[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${colors.bg} ${colors.text} ${colors.border} ${className}`}
    >
      {statusIcons[status]}
      {label}
    </span>
  );
};

export default ReviewStatusBadge;
