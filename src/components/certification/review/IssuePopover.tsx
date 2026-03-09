// IssuePopover Component
// Figma-like floating panel that shows when clicking a PDF pin

import { X, CheckCircle, RotateCcw, AlertCircle } from "lucide-react";
import { Issue } from "@/types/review";
import CommentThread from "./CommentThread";
import CommentInput from "./CommentInput";

interface IssuePopoverProps {
  issue: Issue;
  issueNumber: number;
  position: { x: number; y: number };
  containerRect: DOMRect;
  onClose: () => void;
  onAddComment: (issueId: string, text: string) => void;
  onDeleteComment: (issueId: string, commentId: string) => void;
  onToggleStatus: (issueId: string) => void;
  isReadOnly?: boolean;
}

const IssuePopover = ({
  issue,
  issueNumber,
  position,
  containerRect,
  onClose,
  onAddComment,
  onDeleteComment,
  onToggleStatus,
  isReadOnly = false,
}: IssuePopoverProps) => {
  const isResolved = issue.status === "resolved";

  // Calculate popover position to keep it within container bounds
  const popoverWidth = 320;
  const popoverHeight = 400; // Approximate max height

  let left = position.x + 20; // Offset from pin
  let top = position.y - 40;

  // Adjust if popover would overflow right edge
  if (left + popoverWidth > containerRect.width) {
    left = position.x - popoverWidth - 20;
  }

  // Adjust if popover would overflow bottom
  if (top + popoverHeight > containerRect.height) {
    top = Math.max(10, containerRect.height - popoverHeight - 10);
  }

  // Ensure top is not negative
  if (top < 10) {
    top = 10;
  }

  return (
    <div
      className="absolute bg-background rounded-lg shadow-xl border border-border z-50"
      style={{
        left: `${left}px`,
        top: `${top}px`,
        width: `${popoverWidth}px`,
        maxHeight: `${popoverHeight}px`,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div
            className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold text-white ${
              isResolved ? "bg-green-500" : "bg-amber-500"
            }`}
          >
            {issueNumber}
          </div>
          <span className="text-sm font-medium text-foreground">
            Issue #{issueNumber}
          </span>
          {isResolved && (
            <span className="text-[10px] font-medium text-green-600 bg-green-100 px-1.5 py-0.5 rounded">
              Resolved
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-muted transition-colors"
          title="Close"
        >
          <X className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>

      {/* Issue description */}
      <div className="px-4 py-3 border-b border-border">
        <div className="flex items-start gap-2">
          <AlertCircle className={`h-4 w-4 mt-0.5 flex-shrink-0 ${isResolved ? "text-green-500" : "text-amber-500"}`} />
          <p className="text-sm text-foreground leading-relaxed">{issue.text}</p>
        </div>
        {issue.location && (
          <p className="text-[10px] text-muted-foreground mt-2 ml-6">
            {issue.location.documentName} - Page {issue.location.pageNumber}
          </p>
        )}
      </div>

      {/* Comment thread */}
      <div className="px-4 py-3 flex-1 overflow-hidden">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
          Comments ({issue.comments?.length || 0})
        </h4>
        <CommentThread
          comments={issue.comments || []}
          onDeleteComment={(commentId) => onDeleteComment(issue.id, commentId)}
          isReadOnly={isReadOnly}
        />
      </div>

      {/* Add comment input */}
      {!isReadOnly && (
        <div className="px-4 pb-3">
          <CommentInput
            onSubmit={(text) => onAddComment(issue.id, text)}
            placeholder="Add a comment..."
          />
        </div>
      )}

      {/* Actions */}
      {!isReadOnly && (
        <div className="px-4 py-3 border-t border-border bg-muted/30 rounded-b-lg">
          <button
            onClick={() => onToggleStatus(issue.id)}
            className={`flex w-full items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
              isResolved
                ? "bg-amber-500/10 text-amber-700 hover:bg-amber-500/20"
                : "bg-green-500/10 text-green-700 hover:bg-green-500/20"
            }`}
          >
            {isResolved ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                Reopen Issue
              </>
            ) : (
              <>
                <CheckCircle className="h-3.5 w-3.5" />
                Mark as Resolved
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export default IssuePopover;
