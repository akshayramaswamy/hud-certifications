// ReviewQueueRail Component
// Left rail showing the list of assigned Section 8 PBRA certifications for batch review

import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Building2,
  ChevronLeft,
  ChevronRight,
  Lock,
} from "lucide-react";
import { ReviewQueueItem } from "@/data/review-queue-data";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";

type FilterStatus = "all" | "pending" | "completed";

interface ReviewQueueRailProps {
  items: ReviewQueueItem[];
  selectedCertId: string;
  filterStatus: FilterStatus;
  counts: { all: number; pending: number; completed: number };
  onSelectCert: (id: string) => void;
  onSetFilter: (status: FilterStatus) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

const statusConfig = {
  not_started: {
    label: "Not Started",
    color: "text-muted-foreground",
    bg: "bg-muted",
    icon: Clock,
  },
  in_progress: {
    label: "In Progress",
    color: "text-amber-600",
    bg: "bg-amber-500/10",
    icon: Clock,
  },
  completed: {
    label: "Completed",
    color: "text-green-600",
    bg: "bg-green-500/10",
    icon: CheckCircle,
  },
};

const ReviewQueueRail = ({
  items,
  selectedCertId,
  filterStatus,
  counts,
  onSelectCert,
  onSetFilter,
  collapsed,
  onToggleCollapsed,
}: ReviewQueueRailProps) => {
  if (collapsed) {
    return (
      <div className="flex w-10 flex-col items-center border-r border-border bg-card py-3">
        <button
          onClick={onToggleCollapsed}
          className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          title="Expand queue"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <div className="mt-3 flex flex-col items-center gap-1">
          <span className="text-[10px] font-semibold text-foreground">{counts.pending}</span>
          <span className="text-[8px] text-muted-foreground leading-tight text-center">
            pending
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-[260px] flex-col border-r border-border bg-card">
      {/* Header */}
      <div className="border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-foreground">Review Queue</h2>
          <button
            onClick={onToggleCollapsed}
            className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            title="Collapse queue"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Filter tabs */}
        <div className="mt-2 flex gap-1">
          {(["all", "pending", "completed"] as FilterStatus[]).map((status) => (
            <button
              key={status}
              onClick={() => onSetFilter(status)}
              className={`rounded-full px-2.5 py-1 text-[10px] font-medium transition-colors ${
                filterStatus === status
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {status === "all" ? `All (${counts.all})` : status === "pending" ? `Pending (${counts.pending})` : `Done (${counts.completed})`}
            </button>
          ))}
        </div>
      </div>

      {/* Queue items */}
      <div className="flex-1 overflow-y-auto">
        {items.map((item) => {
          const isSelected = item.certificationId === selectedCertId;
          const config = statusConfig[item.reviewStatus];
          const StatusIcon = config.icon;
          const isLocked = item.certificationId !== "489";

          const itemContent = (
            <div className="flex items-start gap-2.5">
              <div className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full ${config.bg}`}>
                {isLocked ? (
                  <Lock className="h-3 w-3 text-muted-foreground" />
                ) : (
                  <StatusIcon className={`h-3 w-3 ${config.color}`} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">
                    {item.householdName}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    #{item.certificationId}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <Building2 className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                  <span className="text-[10px] text-muted-foreground truncate">
                    {item.building} - {item.unit}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[10px] text-muted-foreground">
                    {item.certificationType === "Annual Recertification"
                      ? "Annual Recert"
                      : item.certificationType === "Move-In Certification"
                      ? "Move-In"
                      : item.certificationType === "Gross Rent Change"
                      ? "Gross Rent"
                      : "Interim"}
                  </span>
                  <span className={`text-[10px] font-medium ${config.color}`}>
                    {config.label}
                  </span>
                </div>

                {/* Progress bar */}
                {item.reviewStatus !== "not_started" && !isLocked && (
                  <div className="mt-1.5 h-1 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        item.reviewStatus === "completed" ? "bg-green-500" : "bg-primary"
                      }`}
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                )}

                {/* Risk flags and due date */}
                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-[10px] text-muted-foreground">
                    Due {item.dueDate}
                  </span>
                  {item.riskFlags > 0 && !isLocked && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-amber-600">
                      <AlertTriangle className="h-3 w-3" />
                      {item.riskFlags}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );

          if (isLocked) {
            return (
              <Tooltip key={item.certificationId}>
                <TooltipTrigger asChild>
                  <div
                    className="w-full text-left px-4 py-2.5 border-b border-border opacity-50 cursor-not-allowed"
                  >
                    {itemContent}
                  </div>
                </TooltipTrigger>
                <TooltipContent side="right">
                  <p className="text-xs">Demo only — data not available</p>
                </TooltipContent>
              </Tooltip>
            );
          }

          return (
            <button
              key={item.certificationId}
              onClick={() => onSelectCert(item.certificationId)}
              className={`w-full text-left px-4 py-2.5 border-b border-border transition-colors ${
                isSelected
                  ? "bg-primary/5 border-l-2 border-l-primary"
                  : "hover:bg-muted/50"
              }`}
            >
              {itemContent}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ReviewQueueRail;
