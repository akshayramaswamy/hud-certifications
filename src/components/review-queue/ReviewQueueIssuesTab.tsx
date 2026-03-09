// ReviewQueueIssuesTab Component
// Lightweight issues panel for the review queue work area
// Modal rendering is handled by the parent (ReviewQueueWorkArea)

import { useState } from "react";
import { Plus, Upload } from "lucide-react";
import { Issue } from "@/types/review";
import IssueItem from "@/components/certification/review/IssueItem";

interface ReviewQueueIssuesTabProps {
  issues: Issue[];
  selectedIssueId: string | null;
  onSelectIssue: (issueId: string | null) => void;
  onToggleIssueStatus: (issueId: string) => void;
  onRequestAddIssue: () => void;
  onUploadIssues?: () => void;
}

type IssueFilter = "open" | "resolved";

const ReviewQueueIssuesTab = ({
  issues,
  selectedIssueId,
  onSelectIssue,
  onToggleIssueStatus,
  onRequestAddIssue,
  onUploadIssues,
}: ReviewQueueIssuesTabProps) => {
  const [filter, setFilter] = useState<IssueFilter>("open");

  const openIssues = issues.filter((i) => i.status === "open");
  const resolvedIssues = issues.filter((i) => i.status === "resolved");
  const filteredIssues = filter === "open" ? openIssues : resolvedIssues;

  return (
    <div className="flex h-full flex-col">
      {/* Header with filter tabs */}
      <div className="border-b border-border px-4 py-2.5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-foreground">Issues</span>
          <div className="flex items-center gap-1">
            {onUploadIssues && (
              <button
                onClick={onUploadIssues}
                className="flex items-center gap-1 rounded px-2 py-1 text-[10px] font-medium text-primary hover:bg-primary/10"
                title="Upload compliance issues"
              >
                <Upload className="h-3 w-3" />
                Upload
              </button>
            )}
            <button
              onClick={onRequestAddIssue}
              className="flex items-center gap-1 rounded px-2 py-1 text-[10px] font-medium text-primary hover:bg-primary/10"
            >
              <Plus className="h-3 w-3" />
              Add Issue
            </button>
          </div>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setFilter("open")}
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium transition-colors ${
              filter === "open"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted"
            }`}
          >
            Open ({openIssues.length})
          </button>
          <button
            onClick={() => setFilter("resolved")}
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium transition-colors ${
              filter === "resolved"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted"
            }`}
          >
            Resolved ({resolvedIssues.length})
          </button>
        </div>
      </div>

      {/* Issues list */}
      <div className="flex-1 overflow-y-auto px-2 py-2">
        {filteredIssues.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-xs text-muted-foreground">
              {filter === "open" ? "No open issues" : "No resolved issues"}
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {filteredIssues.map((issue, idx) => (
              <IssueItem
                key={issue.id}
                issue={issue}
                issueNumber={idx + 1}
                isSelected={issue.id === selectedIssueId}
                onToggle={onToggleIssueStatus}
                onSelect={onSelectIssue}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReviewQueueIssuesTab;
