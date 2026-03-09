// IssueItem Component
// Displays a single issue with numbered pin, toggle capability, and location navigation

import { Check, MapPin } from "lucide-react";
import { Issue } from "@/types/review";

interface IssueItemProps {
  issue: Issue;
  issueNumber: number;
  isSelected?: boolean;
  onToggle: (issueId: string) => void;
  onSelect?: (issueId: string | null) => void;
  disabled?: boolean;
}

const IssueItem = ({
  issue,
  issueNumber,
  isSelected = false,
  onToggle,
  onSelect,
  disabled = false,
}: IssueItemProps) => {
  const isResolved = issue.status === "resolved";
  const hasLocation = !!issue.location;

  const handleClick = (e: React.MouseEvent) => {
    // If clicking the checkbox area (the numbered circle), toggle status
    const target = e.target as HTMLElement;
    const isCheckboxClick = target.closest("[data-checkbox]");

    if (isCheckboxClick && !disabled) {
      onToggle(issue.id);
    } else if (onSelect) {
      // Otherwise, select the issue for navigation
      onSelect(isSelected ? null : issue.id);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`flex w-full items-start gap-2 rounded px-2 py-1.5 text-left transition-colors ${
        disabled
          ? "cursor-not-allowed opacity-60"
          : "cursor-pointer hover:bg-muted/50"
      } ${isSelected ? "bg-amber-500/10 ring-1 ring-amber-500/30" : ""}`}
    >
      {/* Numbered circle matching PDF pin - shows checkmark on hover to indicate clickability */}
      <div className="mt-0.5 flex-shrink-0 group" data-checkbox>
        {isResolved ? (
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-500">
            <Check className="h-3 w-3 text-white" strokeWidth={3} />
          </div>
        ) : (
          <div
            className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-semibold text-white cursor-pointer transition-colors ${
              isSelected ? "bg-amber-500" : "bg-amber-400 group-hover:bg-green-500"
            }`}
            title="Click to resolve"
          >
            <span className="group-hover:hidden">{issueNumber}</span>
            <Check className="h-3 w-3 hidden group-hover:block" strokeWidth={3} />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <span
          className={`text-xs leading-tight block ${
            isResolved ? "text-muted-foreground line-through" : "text-foreground"
          }`}
        >
          {issue.text}
        </span>
        {hasLocation && (
          <div className="flex items-center gap-1 mt-1">
            <MapPin className="h-3 w-3 text-muted-foreground" />
            <span className="text-[10px] text-muted-foreground">
              Page {issue.location!.pageNumber}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default IssueItem;
