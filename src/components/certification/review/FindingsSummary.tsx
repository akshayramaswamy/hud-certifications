// FindingsSummary Component
// Read-only bar showing unresolved/resolved counts

import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Issue } from "@/types/review";

interface FindingsSummaryProps {
  issues: Issue[];
}

const FindingsSummary = ({ issues }: FindingsSummaryProps) => {
  const unresolvedCount = issues.filter((i) => i.status === "open").length;
  const resolvedCount = issues.filter((i) => i.status === "resolved").length;

  return (
    <div className="flex items-center gap-4 border-b border-border bg-muted/30 px-4 py-2">
      <div className="flex items-center gap-1.5">
        <AlertCircle className="h-4 w-4 text-amber-500" />
        <span className="text-sm font-medium text-foreground">
          Unresolved ({unresolvedCount})
        </span>
      </div>
      <div className="h-4 w-px bg-border" />
      <div className="flex items-center gap-1.5">
        <CheckCircle2 className="h-4 w-4 text-green-500" />
        <span className="text-sm text-muted-foreground">
          Resolved ({resolvedCount})
        </span>
      </div>
    </div>
  );
};

export default FindingsSummary;
