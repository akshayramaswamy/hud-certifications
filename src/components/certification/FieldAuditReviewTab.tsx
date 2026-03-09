// FieldAuditReviewTab Component
// Three-panel layout: TIC PDF viewer (center) + Field Audit Panel (left) + Evidence Viewer (right)
// Provides side-by-side review of TIC forms with calculation breakdowns and linked source documents

import { useMemo } from "react";
import { FileText, Eye } from "lucide-react";
import { useDraftForms } from "@/hooks/useDraftForms";
import { useFieldAudit } from "@/hooks/useFieldAudit";
import { useComplianceReview } from "@/hooks/useComplianceReview";
import { PDFViewer } from "./pdf-viewer";
import { FieldAuditPanel, EvidenceViewer } from "./field-audit";
import { PDFLocation } from "@/types/review";

const FieldAuditReviewTab = () => {
  const {
    forms,
    selectedForm,
    isGenerating,
    totalReady,
    selectForm,
    downloadForm,
  } = useDraftForms();

  const {
    auditData,
    selectedFieldId,
    selectedField,
    selectField,
    evidenceDocFormId,
    openEvidence,
    closeEvidence,
    nextField,
    prevField,
    fieldIndex,
    fieldCount,
  } = useFieldAudit();

  const {
    issues,
    selectedIssueId,
    selectIssue,
    addComment,
    deleteComment,
    toggleIssueStatus,
    isReadOnly,
  } = useComplianceReview("489");

  // Find the evidence form by ID
  const evidenceForm = useMemo(
    () => (evidenceDocFormId ? forms.find((f) => f.id === evidenceDocFormId) || null : null),
    [evidenceDocFormId, forms]
  );

  // Always show TIC form in the main viewer
  const ticForm = useMemo(
    () => forms.find((f) => f.id === "tic") || null,
    [forms]
  );

  // No-op handlers for PDFViewer props we don't use in audit mode
  const handleAddIssueWithLocation = (_location: PDFLocation) => {};
  const handleCancelAddIssue = () => {};

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-background px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <Eye className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              Form Audit Review
            </h2>
            <p className="text-xs text-muted-foreground">
              TIC field breakdown with linked evidence &bull;{" "}
              <span className="font-medium text-green-600">
                {auditData.summary.fieldsVerified}
              </span>
              /{auditData.summary.fieldsTotal} verified
              {auditData.summary.fieldsPending > 0 && (
                <>
                  {" "}&bull;{" "}
                  <span className="font-medium text-amber-600">
                    {auditData.summary.fieldsPending} pending
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        {evidenceDocFormId && (
          <div className="flex items-center gap-2 text-xs text-blue-700 bg-blue-50 dark:bg-blue-950/30 rounded-lg px-3 py-1.5">
            <FileText className="h-3.5 w-3.5" />
            Side-by-side view active
          </div>
        )}
      </div>

      {/* Three-panel layout */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Left panel - Field Audit Panel */}
        <div
          className={`border-r border-border bg-muted/30 overflow-hidden ${
            evidenceDocFormId ? "w-[25%] min-w-[240px]" : "w-[30%] min-w-[280px] max-w-[360px]"
          }`}
        >
          <FieldAuditPanel
            auditData={auditData}
            selectedFieldId={selectedFieldId}
            onSelectField={selectField}
            onOpenEvidence={openEvidence}
            onNextField={nextField}
            onPrevField={prevField}
            fieldIndex={fieldIndex}
            fieldCount={fieldCount}
          />
        </div>

        {/* Center panel - TIC PDF Viewer */}
        <div className={`overflow-hidden ${evidenceDocFormId ? "flex-1" : "flex-1"}`}>
          <PDFViewer
            form={ticForm}
            issues={issues}
            selectedIssueId={selectedIssueId}
            isAddingIssue={false}
            isReadOnly={true}
            onDownload={downloadForm}
            onSelectIssue={selectIssue}
            onAddIssueWithLocation={handleAddIssueWithLocation}
            onCancelAddIssue={handleCancelAddIssue}
            onAddComment={addComment}
            onDeleteComment={deleteComment}
            onToggleIssueStatus={toggleIssueStatus}
          />
        </div>

        {/* Right panel - Evidence Viewer (shown when a document is selected) */}
        {evidenceForm && (
          <div className="w-[35%] min-w-[300px] max-w-[450px] overflow-hidden">
            <EvidenceViewer form={evidenceForm} onClose={closeEvidence} />
          </div>
        )}
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between border-t border-border bg-muted/50 px-4 py-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-green-500" />
            <span className="text-xs text-muted-foreground">
              {auditData.summary.fieldsVerified} Verified
            </span>
          </div>
          {auditData.summary.fieldsPending > 0 && (
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-amber-500" />
              <span className="text-xs text-muted-foreground">
                {auditData.summary.fieldsPending} Pending
              </span>
            </div>
          )}
          {auditData.summary.hasDiscrepancies && (
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-destructive" />
              <span className="text-xs text-muted-foreground">
                Discrepancies found
              </span>
            </div>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Reviewing TIC for Garcia household &bull; Certification #489
        </p>
      </div>
    </div>
  );
};

export default FieldAuditReviewTab;
