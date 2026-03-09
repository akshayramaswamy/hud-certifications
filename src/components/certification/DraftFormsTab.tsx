// DraftFormsTab Component
// Main tab component for draft forms with split view and compliance review

import { useState, useMemo, useCallback } from "react";
import { Download, Send, RefreshCw, FileText, Bug, PanelRightClose, PanelRightOpen } from "lucide-react";
import { discoverTICFields, discoverAndCopyMapping } from "@/data/forms/pdfco-field-discovery";
import { isPdfCoConfigured } from "@/services/pdfco";
import { useDraftForms } from "@/hooks/useDraftForms";
import { useComplianceReview } from "@/hooks/useComplianceReview";
import { useFieldAudit } from "@/hooks/useFieldAudit";
import { PDFViewer } from "./pdf-viewer";
import SendForSignatureModal from "./draft-forms/SendForSignatureModal";
import { AddIssueModal } from "./review";
import { FieldAuditPanel, EvidenceViewer } from "@/components/certification/field-audit";
import ReviewQueueIssuesTab from "@/components/review-queue/ReviewQueueIssuesTab";
import ReviewQueueDocsTab from "@/components/review-queue/ReviewQueueDocsTab";
import { PDFLocation } from "@/types/review";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DraftFormsTabProps {
  onNavigateToVerifications?: () => void;
}

const DraftFormsTab = ({ onNavigateToVerifications }: DraftFormsTabProps) => {
  const {
    forms,
    selectedForm,
    isGenerating,
    totalReady,
    selectForm,
    regenerateForm,
    regenerateAll,
    downloadForm,
    downloadAll,
  } = useDraftForms();

  const {
    issues,
    addIssue,
    addIssueWithLocation,
    importIssues,
    toggleIssueStatus,
    addComment,
    deleteComment,
    selectedIssueId,
    isAddingIssue,
    selectIssue,
    setAddingIssue,
    pendingLocation,
    setPendingLocation,
    isReadOnly,
    openIssuesCount,
  } = useComplianceReview("489");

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
  } = useFieldAudit("489");

  const [signatureModalOpen, setSignatureModalOpen] = useState(false);
  const [addIssueModalOpen, setAddIssueModalOpen] = useState(false);
  const [rightPanelTab, setRightPanelTab] = useState<"audit" | "issues" | "docs">("audit");
  const [panelCollapsed, setPanelCollapsed] = useState(false);

  // Find the evidence form by ID
  const evidenceForm = useMemo(
    () => (evidenceDocFormId ? forms.find((f) => f.id === evidenceDocFormId) || null : null),
    [evidenceDocFormId, forms]
  );

  // Compute active page from selected field for PDF scroll targeting
  const activePage = useMemo(() => {
    if (!selectedFieldId) return undefined;
    const field = auditData.fields.find((f) => f.id === selectedFieldId);
    return field?.pageNumber;
  }, [selectedFieldId, auditData.fields]);

  const isEvidenceOpen = !!evidenceDocFormId;

  // Handle "Add Issue" from Issues tab (no location)
  const handleRequestAddIssue = useCallback(() => {
    setPendingLocation(null);
    setAddIssueModalOpen(true);
  }, [setPendingLocation]);

  // Handle drawing completion - opens modal with pending location
  const handleAddIssueWithLocation = useCallback((location: PDFLocation) => {
    // If location has empty documentId, this is a toggle to enter drawing mode
    if (!location.documentId) {
      setAddingIssue(true);
      return;
    }
    // Otherwise, we have a drawn region - store it and open modal
    setPendingLocation(location);
    setAddIssueModalOpen(true);
  }, [setAddingIssue, setPendingLocation]);

  // Handle cancel from drawing mode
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

  // Diagnostic function to discover actual PDF field names using pdf.co API
  const handleDiagnose = async () => {
    if (!isPdfCoConfigured()) {
      console.error('pdf.co API key not configured!');
      console.log('Add VITE_PDFCO_API_KEY=your_key to .env file');
      alert('pdf.co API key not configured. Add VITE_PDFCO_API_KEY to .env file.');
      return;
    }

    console.log('\nStarting TIC PDF Field Discovery via pdf.co...\n');

    const result = await discoverTICFields();

    if (!result.success) {
      console.error('Discovery failed:', result.error);
      alert(`Discovery failed: ${result.error}`);
      return;
    }

    console.log(`\nFound ${result.totalFields} fields!`);
    console.log('\nField Mapping Template has been logged to console.');
    console.log('Check the console for the full mapping template to copy.\n');

    // Copy mapping template to clipboard
    await discoverAndCopyMapping();
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-background px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
            <FileText className="h-4 w-4 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-foreground">Draft Forms</h2>
            </div>
            <p className="text-xs text-muted-foreground">
              {isGenerating ? (
                "Generating forms..."
              ) : (
                <>
                  <span className="font-medium text-status-new">{totalReady} forms</span>{" "}
                  ready for review
                </>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Dev-only diagnostic button - uses pdf.co API */}
          {process.env.NODE_ENV === 'development' && (
            <button
              onClick={handleDiagnose}
              className="flex items-center gap-1.5 rounded border border-dashed border-amber-500 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-500/20"
              title="Discover PDF field names using pdf.co API (dev only)"
            >
              <Bug className="h-3.5 w-3.5" />
              Discover Fields (pdf.co)
            </button>
          )}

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
        </div>
      </div>


      {/* Split view: PDF (left) | Audit/Issues/Docs (right, collapsible) */}
      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Left panel - PDF viewer */}
        <div className="flex-1 overflow-hidden">
          <PDFViewer
            form={selectedForm}
            issues={issues}
            selectedIssueId={selectedIssueId}
            isAddingIssue={isAddingIssue}
            isReadOnly={isReadOnly}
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

        {/* Right panel - Audit / Issues / Docs (collapsible) */}
        {panelCollapsed ? (
          <div className="w-10 border-l border-border bg-muted/30 flex flex-col items-center py-3 gap-2">
            <button
              onClick={() => setPanelCollapsed(false)}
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
                onClick={() => setPanelCollapsed(true)}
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

      {/* Evidence viewer - Sheet overlay */}
      <Sheet open={isEvidenceOpen} onOpenChange={(open) => { if (!open) closeEvidence(); }}>
        <SheetContent side="right" className="w-[900px] sm:max-w-[900px] p-0 overflow-hidden">
          <SheetTitle className="sr-only">Evidence Viewer</SheetTitle>
          {evidenceForm && <EvidenceViewer form={evidenceForm} onClose={closeEvidence} />}
        </SheetContent>
      </Sheet>

      {/* Status bar */}
      <div className="flex items-center justify-between border-t border-border bg-muted/50 px-4 py-2">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="h-2 w-2 rounded-full bg-status-new" />
            <span className="text-xs text-muted-foreground">
              {forms.filter((f) => f.status === "ready").length} Ready
            </span>
          </div>
          {forms.some((f) => f.status === "generating") && (
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 animate-pulse rounded-full bg-status-waiting" />
              <span className="text-xs text-muted-foreground">
                {forms.filter((f) => f.status === "generating").length} Generating
              </span>
            </div>
          )}
          {forms.some((f) => f.status === "error") && (
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-destructive" />
              <span className="text-xs text-muted-foreground">
                {forms.filter((f) => f.status === "error").length} Error
              </span>
            </div>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Forms are pre-filled with household data from certification #489
        </p>
      </div>

      {/* Send for Signature Modal */}
      <SendForSignatureModal
        isOpen={signatureModalOpen}
        onClose={() => setSignatureModalOpen(false)}
        forms={forms}
      />

      {/* Add Issue Modal (for PDF region marking) */}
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

export default DraftFormsTab;
