// ReviewQueueWorkArea Component
// Two-panel layout: HUD-50059 PDF (left, flex-1) | FieldAudit/Issues (right, collapsible)
// Evidence opens as a Sheet overlay

import { useState, useMemo, useCallback } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  PanelRightClose,
  PanelRightOpen,
  RefreshCw,
  Send,
} from "lucide-react";
import { useDraftForms } from "@/hooks/useDraftForms";
import { useFieldAudit } from "@/hooks/useFieldAudit";
import { useComplianceReview } from "@/hooks/useComplianceReview";
import { PDFViewer } from "@/components/certification/pdf-viewer";
import { FieldAuditPanel, EvidenceViewer } from "@/components/certification/field-audit";
import ReviewQueueIssuesTab from "./ReviewQueueIssuesTab";
import ReviewQueueDocsTab from "./ReviewQueueDocsTab";
import AddIssueModal from "@/components/certification/review/AddIssueModal";
import ReviewQueueApprovalModal from "./ReviewQueueApprovalModal";
import SendForSignatureModal from "@/components/certification/draft-forms/SendForSignatureModal";
import { PDFLocation } from "@/types/review";
import { ReviewQueueItem } from "@/data/review-queue-data";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ReviewQueueWorkAreaProps {
  selectedItem: ReviewQueueItem | null;
  onNextCert: () => void;
  onPrevCert: () => void;
  certIndex: number;
  certCount: number;
}

type RightPanelTab = "audit" | "issues" | "docs";

const ReviewQueueWorkArea = ({
  selectedItem,
  onNextCert,
  onPrevCert,
  certIndex,
  certCount,
}: ReviewQueueWorkAreaProps) => {
  const certId = selectedItem?.certificationId || "489";
  const [rightPanelTab, setRightPanelTab] = useState<RightPanelTab>("audit");
  const [auditCollapsed, setAuditCollapsed] = useState(false);
  const [addIssueModalOpen, setAddIssueModalOpen] = useState(false);
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [signatureModalOpen, setSignatureModalOpen] = useState(false);

  const {
    forms,
    selectedForm,
    isGenerating,
    totalReady,
    downloadForm,
    downloadAll,
    regenerateAll,
  } = useDraftForms();

  const {
    auditData,
    selectedFieldId,
    selectField,
    evidenceDocFormId,
    openEvidence,
    closeEvidence,
    nextField,
    prevField,
    fieldIndex,
    fieldCount,
    fieldOverrides,
    itemOverrides,
    overrideField,
    overrideItem,
    clearOverride,
    clearAllOverrides,
    overrideCount,
  } = useFieldAudit(certId);

  const {
    issues,
    selectedIssueId,
    selectIssue,
    addIssue,
    addIssueWithLocation,
    isAddingIssue,
    setAddingIssue,
    openIssuesCount,
    pendingLocation,
    setPendingLocation,
    addComment,
    deleteComment,
    toggleIssueStatus,
  } = useComplianceReview(certId);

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

  // Compute active page from selected field for PDF scroll targeting
  const activePage = useMemo(() => {
    if (!selectedFieldId) return undefined;
    const field = auditData.fields.find((f) => f.id === selectedFieldId);
    return field?.pageNumber;
  }, [selectedFieldId, auditData.fields]);

  // PDF issue drawing handlers — matches DraftFormsTab pattern
  const handleAddIssueWithLocation = useCallback((location: PDFLocation) => {
    if (!location.documentId) {
      setAddingIssue(true);
      return;
    }
    setPendingLocation(location);
    setAddIssueModalOpen(true);
  }, [setAddingIssue, setPendingLocation]);

  const handleCancelAddIssue = useCallback(() => {
    setAddingIssue(false);
  }, [setAddingIssue]);

  // Handle submitting issue from modal (for PDF region marking)
  const handleSubmitIssueWithLocation = useCallback((text: string) => {
    if (pendingLocation) {
      addIssueWithLocation(text, pendingLocation);
    } else {
      addIssue(text);
    }
    setAddIssueModalOpen(false);
  }, [pendingLocation, addIssueWithLocation, addIssue]);

  // Handle "Add Issue" from Issues tab (no location)
  const handleRequestAddIssue = useCallback(() => {
    setPendingLocation(null);
    setAddIssueModalOpen(true);
  }, [setPendingLocation]);

  const isEvidenceOpen = !!evidenceDocFormId;

  if (!selectedItem) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <div className="text-center">
          <FileText className="mx-auto h-12 w-12 text-muted-foreground/30" />
          <h3 className="mt-4 text-lg font-semibold text-foreground">
            Select a certification
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose a Section 8 PBRA certification from the queue to begin review.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-border bg-background px-4 py-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground">
            {selectedItem.householdName} Household
          </h2>
          <span className="text-xs text-muted-foreground">
            #{selectedItem.certificationId}
          </span>
          <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {selectedItem.certificationType === "Annual Recertification"
              ? "Annual Recert"
              : selectedItem.certificationType === "Move-In Certification"
              ? "Move-In"
              : selectedItem.certificationType === "Gross Rent Change"
              ? "Gross Rent"
              : "Interim"}
          </span>
          <span className="text-[10px] text-muted-foreground">
            {selectedItem.building} - Unit {selectedItem.unit}
          </span>
        </div>

        {/* Action buttons + Prev/Next cert navigation */}
        <div className="flex items-center gap-2">
          {/* Regenerate button */}
          <button
            onClick={regenerateAll}
            disabled={isGenerating}
            className="flex items-center gap-1.5 rounded border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isGenerating ? "animate-spin" : ""}`} />
            Regenerate
          </button>

          {/* Download dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                disabled={totalReady === 0}
                className="flex items-center gap-1.5 rounded border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={downloadAll}>
                <Download className="mr-2 h-4 w-4" />
                Download All ({totalReady} files)
              </DropdownMenuItem>
              {selectedForm && selectedForm.status === "ready" && (
                <DropdownMenuItem onClick={() => downloadForm(selectedForm.id)}>
                  <Download className="mr-2 h-4 w-4" />
                  Download Selected
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Send for signature button */}
          <button
            onClick={() => setSignatureModalOpen(true)}
            disabled={totalReady === 0}
            className="flex items-center gap-1.5 rounded bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            Send for Signature
          </button>

          <div className="mx-1 h-4 w-px bg-border" />
          <span className="text-[10px] text-muted-foreground">
            {certIndex + 1} of {certCount}
          </span>
          <div className="flex items-center gap-0.5">
            <button
              onClick={onPrevCert}
              disabled={certIndex <= 0}
              className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:pointer-events-none"
              title="Previous certification"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={onNextCert}
              disabled={certIndex >= certCount - 1}
              className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:pointer-events-none"
              title="Next certification"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Two-panel layout: PDF (left) | Audit/Issues (right, collapsible) */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Left panel - TIC PDF Viewer */}
        <div className="flex-1 overflow-hidden">
          <PDFViewer
            form={ticForm}
            issues={issues}
            selectedIssueId={selectedIssueId}
            isAddingIssue={isAddingIssue}
            isReadOnly={false}
            scrollToPage={activePage}
            onDownload={downloadForm}
            onSelectIssue={selectIssue}
            onAddIssueWithLocation={handleAddIssueWithLocation}
            onCancelAddIssue={handleCancelAddIssue}
            onAddComment={addComment}
            onDeleteComment={deleteComment}
            onToggleIssueStatus={toggleIssueStatus}
          />
        </div>

        {/* Right panel - Field Audit / Issues (collapsible) */}
        {auditCollapsed ? (
          <div className="w-10 border-l border-border bg-muted/30 flex flex-col items-center py-3 gap-2">
            <button
              onClick={() => setAuditCollapsed(false)}
              className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              title="Expand audit panel"
            >
              <PanelRightOpen className="h-4 w-4" />
            </button>
            <span className="text-[9px] font-medium text-muted-foreground [writing-mode:vertical-lr] rotate-180 mt-2">
              Audit
            </span>
          </div>
        ) : (
          <div className="w-[30%] min-w-[280px] max-w-[360px] border-l border-border bg-muted/30 overflow-hidden flex flex-col">
            {/* Tab bar with collapse toggle */}
            <div className="flex border-b border-border bg-background">
              <button
                onClick={() => setRightPanelTab("audit")}
                className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${
                  rightPanelTab === "audit"
                    ? "text-foreground border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Audit
              </button>
              <button
                onClick={() => setRightPanelTab("issues")}
                className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${
                  rightPanelTab === "issues"
                    ? "text-foreground border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Issues{openIssuesCount > 0 ? ` (${openIssuesCount})` : ""}
              </button>
              <button
                onClick={() => setRightPanelTab("docs")}
                className={`flex-1 px-3 py-2 text-xs font-medium transition-colors ${
                  rightPanelTab === "docs"
                    ? "text-foreground border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Docs
              </button>
              <button
                onClick={() => setAuditCollapsed(true)}
                className="px-2 py-2 text-muted-foreground hover:text-foreground"
                title="Collapse panel"
              >
                <PanelRightClose className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Tab content */}
            {rightPanelTab === "audit" ? (
              <FieldAuditPanel
                auditData={auditData}
                selectedFieldId={selectedFieldId}
                onSelectField={selectField}
                onOpenEvidence={openEvidence}
                onNextField={nextField}
                onPrevField={prevField}
                fieldIndex={fieldIndex}
                fieldCount={fieldCount}
                fieldOverrides={fieldOverrides}
                itemOverrides={itemOverrides}
                onOverrideField={overrideField}
                onOverrideItem={overrideItem}
                onClearOverride={clearOverride}
                onClearAllOverrides={clearAllOverrides}
                overrideCount={overrideCount}
                onRegenerateForms={() => { console.log("Regenerate with overrides"); regenerateAll(); }}
              />
            ) : rightPanelTab === "issues" ? (
              <ReviewQueueIssuesTab
                issues={issues}
                selectedIssueId={selectedIssueId}
                onSelectIssue={selectIssue}
                onToggleIssueStatus={toggleIssueStatus}
                onRequestAddIssue={handleRequestAddIssue}
                onUploadIssues={() => console.log("Upload compliance issues")}
              />
            ) : (
              <ReviewQueueDocsTab
                forms={forms}
                onViewDocument={openEvidence}
              />
            )}
          </div>
        )}
      </div>

      {/* Decision footer */}
      <footer className="flex items-center justify-between border-t border-border bg-background px-4 py-3">
        {/* Left side: audit/issues summary */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-status-new" />
            <span className="text-xs text-muted-foreground">{auditData.summary.fieldsVerified} verified</span>
          </div>
          {openIssuesCount > 0 && (
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-status-waiting" />
              <span className="text-xs text-muted-foreground">{openIssuesCount} open issues</span>
            </div>
          )}
        </div>
        {/* Right side: Request Info + Decision dropdown */}
        <div className="flex items-center gap-2">
          <button
            className="rounded border border-primary px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/5"
          >
            Request Additional Info
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1 rounded bg-primary-dark px-3 py-1.5 text-xs font-medium text-primary-dark-foreground hover:bg-primary-dark/90">
                Decision
                <ChevronDown className="h-3 w-3" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem
                onClick={() => setApprovalModalOpen(true)}
                className="flex items-center gap-2"
              >
                <div className="h-2 w-2 rounded-full bg-status-new" />
                Approve
              </DropdownMenuItem>
              <DropdownMenuItem className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-status-waiting" />
                Approve with Conditions
              </DropdownMenuItem>
              <DropdownMenuItem className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-destructive" />
                Return — Needs Correction
              </DropdownMenuItem>
              <DropdownMenuItem className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-destructive" />
                Terminate Assistance
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </footer>

      {/* Evidence viewer - Sheet overlay */}
      <Sheet open={isEvidenceOpen} onOpenChange={(open) => { if (!open) closeEvidence(); }}>
        <SheetContent side="right" className="w-[900px] sm:max-w-[900px] p-0 overflow-hidden">
          <SheetTitle className="sr-only">Evidence Viewer</SheetTitle>
          {evidenceForm && <EvidenceViewer form={evidenceForm} onClose={closeEvidence} />}
        </SheetContent>
      </Sheet>

      {/* Approval Modal */}
      <ReviewQueueApprovalModal
        open={approvalModalOpen}
        onOpenChange={setApprovalModalOpen}
        auditData={auditData}
        certId={certId}
        householdName={selectedItem.householdName}
      />

      {/* Send for Signature Modal */}
      <SendForSignatureModal
        isOpen={signatureModalOpen}
        onClose={() => setSignatureModalOpen(false)}
        forms={forms}
      />

      {/* Add Issue Modal (for PDF region marking or manual add) */}
      <AddIssueModal
        open={addIssueModalOpen}
        onOpenChange={(open) => {
          setAddIssueModalOpen(open);
          if (!open) {
            setPendingLocation(null);
            setAddingIssue(false);
          }
        }}
        onSubmit={handleSubmitIssueWithLocation}
        location={pendingLocation}
      />
    </div>
  );
};

export default ReviewQueueWorkArea;
