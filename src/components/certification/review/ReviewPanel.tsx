// ReviewPanel Component
// Left sidebar panel for compliance review with Figma-style issue tracking

import { useState } from "react";
import {
  Plus,
  ChevronDown,
  ChevronRight,
  CheckCircle,
  FileText,
  AlertCircle,
  CheckCircle2,
  Upload,
  Download,
  Mail,
  Clock,
  ExternalLink,
} from "lucide-react";
import { DraftForm } from "@/data/forms/form-types";
import { Issue } from "@/types/review";
import IssueItem from "./IssueItem";
import AddIssueModal from "./AddIssueModal";
import IssueUploadModal from "./IssueUploadModal";
import { allVerifications } from "@/data/verification-data";

interface ReviewPanelProps {
  issues: Issue[];
  forms: DraftForm[];
  selectedFormId: string | null;
  selectedIssueId?: string | null;
  isReadOnly: boolean;
  onSelectForm: (formId: string) => void;
  onAddIssue: (text: string) => void;
  onImportIssues: (issues: { text: string; pageNumber?: number }[]) => void;
  onToggleIssue: (issueId: string) => void;
  onSelectIssue?: (issueId: string | null) => void;
  onNavigateToVerifications?: () => void;
}

type IssueTab = "unresolved" | "resolved";

const ReviewPanel = ({
  issues,
  forms,
  selectedFormId,
  selectedIssueId,
  isReadOnly,
  onSelectForm,
  onAddIssue,
  onImportIssues,
  onToggleIssue,
  onSelectIssue,
  onNavigateToVerifications,
}: ReviewPanelProps) => {
  const [addIssueModalOpen, setAddIssueModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<IssueTab>("unresolved");
  const [formsExpanded, setFormsExpanded] = useState(true);
  const [supportingDocsExpanded, setSupportingDocsExpanded] = useState(true);
  const [verificationsExpanded, setVerificationsExpanded] = useState(true);

  // Filter issues by status
  const unresolvedIssues = issues.filter((i) => i.status === "open");
  const resolvedIssues = issues.filter((i) => i.status === "resolved");
  const displayedIssues = activeTab === "unresolved" ? unresolvedIssues : resolvedIssues;

  // Get issue number within its status group (1-based) for sequential numbering within each tab
  const getIssueNumber = (issueId: string) => {
    const issue = issues.find((i) => i.id === issueId);
    if (!issue) return 0;

    // Get the list of issues with the same status
    const sameStatusIssues = issue.status === "open" ? unresolvedIssues : resolvedIssues;
    return sameStatusIssues.findIndex((i) => i.id === issueId) + 1;
  };

  const handleExportIssues = () => {
    const exportData = issues.map((issue) => ({
      text: issue.text,
      status: issue.status,
      pageNumber: issue.location?.pageNumber,
      createdAt: issue.createdAt,
    }));
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "issues.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-border bg-muted/30 px-4 py-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Issues
          </h3>
          <div className="flex items-center gap-1">
            {!isReadOnly && (
              <button
                onClick={() => setUploadModalOpen(true)}
                className="rounded p-1 hover:bg-muted"
                title="Upload Issues"
              >
                <Upload className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            )}
            <button
              onClick={handleExportIssues}
              className="rounded p-1 hover:bg-muted"
              title="Download Issues"
            >
              <Download className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        {/* Issues Section with Tabs */}
        <div className="border-b border-border">
          {/* Tab bar */}
          <div className="flex items-center border-b border-border">
            <button
              className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border-b-2 -mb-px transition-colors ${
                activeTab === "unresolved"
                  ? "border-amber-500 text-amber-700"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setActiveTab("unresolved")}
            >
              <AlertCircle className="h-3.5 w-3.5" />
              Unresolved ({unresolvedIssues.length})
            </button>
            <button
              className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border-b-2 -mb-px transition-colors ${
                activeTab === "resolved"
                  ? "border-green-500 text-green-700"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
              onClick={() => setActiveTab("resolved")}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Resolved ({resolvedIssues.length})
            </button>
          </div>

          {/* Issue list */}
          <div className="px-3 py-3">
            {displayedIssues.length > 0 ? (
              <div className="space-y-0.5">
                {displayedIssues.map((issue) => (
                  <IssueItem
                    key={issue.id}
                    issue={issue}
                    issueNumber={getIssueNumber(issue.id)}
                    isSelected={selectedIssueId === issue.id}
                    onToggle={onToggleIssue}
                    onSelect={onSelectIssue}
                    disabled={isReadOnly}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6 text-center">
                {activeTab === "unresolved" ? (
                  <>
                    <CheckCircle2 className="h-8 w-8 text-green-500 mb-2" />
                    <p className="text-xs text-muted-foreground">
                      No unresolved issues
                    </p>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-8 w-8 text-muted-foreground/50 mb-2" />
                    <p className="text-xs text-muted-foreground">
                      No resolved issues yet
                    </p>
                  </>
                )}
              </div>
            )}

            {/* Add Issue Button */}
            {!isReadOnly && (
              <button
                onClick={() => setAddIssueModalOpen(true)}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded border border-dashed border-border bg-background py-2 text-xs font-medium text-muted-foreground hover:border-primary hover:text-foreground"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Issue
              </button>
            )}
          </div>
        </div>

        {/* Forms Section */}
        <div className="border-b border-border">
          <button
            onClick={() => setFormsExpanded(!formsExpanded)}
            className="flex w-full items-center justify-between px-4 py-3 hover:bg-muted/30"
          >
            <div className="flex items-center gap-2">
              {formsExpanded ? (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Forms
              </span>
            </div>
          </button>

          {formsExpanded && (
            <div className="px-3 pb-3 space-y-1">
              {forms
                .filter((f) => f.category === "lihtc-rightsource")
                .map((form) => (
                  <button
                    key={form.id}
                    onClick={() => onSelectForm(form.id)}
                    className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left transition-colors ${
                      selectedFormId === form.id
                        ? "bg-primary/10 text-primary"
                        : "hover:bg-muted/50 text-foreground"
                    }`}
                  >
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="flex-1 truncate text-xs">{form.name}</span>
                    {form.status === "ready" && (
                      <CheckCircle className="h-3.5 w-3.5 text-status-new" />
                    )}
                  </button>
                ))}
            </div>
          )}
        </div>

        {/* Supporting Documents Section */}
        <div className="border-b border-border">
          <button
            onClick={() => setSupportingDocsExpanded(!supportingDocsExpanded)}
            className="flex w-full items-center justify-between px-4 py-3 hover:bg-muted/30"
          >
            <div className="flex items-center gap-2">
              {supportingDocsExpanded ? (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Supporting Documents
              </span>
            </div>
          </button>

          {supportingDocsExpanded && (
            <div className="px-3 pb-3 space-y-1">
              {forms
                .filter((f) => f.category === "supporting-evidence")
                .map((form) => (
                  <button
                    key={form.id}
                    onClick={() => onSelectForm(form.id)}
                    className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left transition-colors ${
                      selectedFormId === form.id
                        ? "bg-primary/10 text-primary"
                        : "hover:bg-muted/50 text-foreground"
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="flex-1 truncate text-xs">{form.name}</span>
                    {form.status === "ready" && (
                      <CheckCircle className="h-3.5 w-3.5 text-status-new" />
                    )}
                  </button>
                ))}
              {forms.filter((f) => f.category === "supporting-evidence").length === 0 && (
                <p className="text-xs text-muted-foreground py-2 px-2">
                  No supporting documents
                </p>
              )}
            </div>
          )}
        </div>

        {/* Third Party Verifications Section */}
        <div className="border-b border-border">
          <div className="flex w-full items-center justify-between px-4 py-3 hover:bg-muted/30">
            <button
              onClick={() => setVerificationsExpanded(!verificationsExpanded)}
              className="flex items-center gap-2"
            >
              {verificationsExpanded ? (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Third Party Verifications
              </span>
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                {allVerifications.filter((v) => v.status === "Pending").length} pending
              </span>
              <button
                onClick={onNavigateToVerifications}
                className="flex items-center gap-1 text-xs font-medium text-link hover:underline"
              >
                View All
                <ExternalLink className="h-3 w-3" />
              </button>
            </div>
          </div>

          {verificationsExpanded && (
            <div className="px-3 pb-3 space-y-1">
              {/* Verification Status Cards */}
              {allVerifications.map((verification) => (
                <div
                  key={verification.id}
                  className={`rounded border p-2 text-left ${
                    verification.status === "Pending"
                      ? "border-status-waiting/30 bg-status-waiting/5"
                      : "border-border bg-card"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {verification.status === "Pending" ? (
                      <Clock className="mt-0.5 h-3.5 w-3.5 text-status-waiting flex-shrink-0" />
                    ) : (
                      <CheckCircle className="mt-0.5 h-3.5 w-3.5 text-status-new flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">
                        {verification.title}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {verification.applicant} • {verification.source}
                      </p>
                      {verification.emailThread && verification.emailThread.length > 0 && (
                        <div className="mt-1.5 flex items-center gap-1 text-[10px] text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          <span>{verification.emailThread.length} email{verification.emailThread.length !== 1 ? "s" : ""}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Verification Documents */}
              <p className="text-[10px] font-medium uppercase text-muted-foreground mt-3 mb-1 px-1">
                Documents
              </p>
              {forms
                .filter((f) => f.category === "third-party-verification")
                .map((form) => (
                  <button
                    key={form.id}
                    onClick={() => onSelectForm(form.id)}
                    className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left transition-colors ${
                      selectedFormId === form.id
                        ? "bg-primary/10 text-primary"
                        : "hover:bg-muted/50 text-foreground"
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="flex-1 truncate text-xs">{form.name}</span>
                    {form.status === "ready" && (
                      <CheckCircle className="h-3.5 w-3.5 text-status-new" />
                    )}
                  </button>
                ))}
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <AddIssueModal
        open={addIssueModalOpen}
        onOpenChange={setAddIssueModalOpen}
        onSubmit={onAddIssue}
      />

      <IssueUploadModal
        open={uploadModalOpen}
        onOpenChange={setUploadModalOpen}
        onImport={onImportIssues}
      />
    </div>
  );
};

export default ReviewPanel;
