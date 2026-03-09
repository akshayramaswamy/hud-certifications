// PDFViewer Component
// Displays PDF using react-pdf with interactive annotation overlays

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Document, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { FileText, AlertCircle, Loader2, Download, ExternalLink, Plus, Minus, ZoomIn } from "lucide-react";
import { DraftForm } from "@/data/forms/form-types";
import { Issue, PDFLocation, BoundingBox } from "@/types/review";
import PDFPage from "./PDFPage";

// Set worker source for pdf.js
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFViewerProps {
  form: DraftForm | null;
  issues: Issue[];
  selectedIssueId: string | null;
  isAddingIssue: boolean;
  isReadOnly: boolean;
  scrollToPage?: number;
  onDownload: (formId: string) => void;
  onSelectIssue: (issueId: string) => void;
  onAddIssueWithLocation: (location: PDFLocation) => void;
  onCancelAddIssue: () => void;
  onAddComment: (issueId: string, text: string) => void;
  onDeleteComment: (issueId: string, commentId: string) => void;
  onToggleIssueStatus: (issueId: string) => void;
}

const PDFViewer = ({
  form,
  issues,
  selectedIssueId,
  isAddingIssue,
  isReadOnly,
  scrollToPage,
  onDownload,
  onSelectIssue,
  onAddIssueWithLocation,
  onCancelAddIssue,
  onAddComment,
  onDeleteComment,
  onToggleIssueStatus,
}: PDFViewerProps) => {
  const [numPages, setNumPages] = useState<number>(0);
  const [scale, setScale] = useState(1.5);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Memoize PDF source to prevent unnecessary re-renders
  const pdfSrc = useMemo(() => {
    if (!form) return null;
    return form.pdfBlob ? URL.createObjectURL(form.pdfBlob) : form.pdfUrl;
  }, [form?.pdfBlob, form?.pdfUrl, form?.id]);

  // Cleanup blob URL on unmount or when form changes
  useEffect(() => {
    return () => {
      if (pdfSrc && form?.pdfBlob) {
        URL.revokeObjectURL(pdfSrc);
      }
    };
  }, [pdfSrc, form?.pdfBlob]);

  // Handle document load success
  const onDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setIsLoading(false);
    setLoadError(null);
  }, []);

  // Handle document load error
  const onDocumentLoadError = useCallback((error: Error) => {
    console.error("PDF load error:", error);
    setIsLoading(false);
    setLoadError(error.message || "Failed to load PDF");
  }, []);

  // Handle draw complete - create issue with location
  const handleDrawComplete = useCallback((pageNumber: number, boundingBox: BoundingBox) => {
    if (!form) return;
    onAddIssueWithLocation({
      documentId: form.id,
      documentName: form.name,
      pageNumber,
      boundingBox,
    });
  }, [form, onAddIssueWithLocation]);

  // Scroll to selected issue's page
  useEffect(() => {
    if (selectedIssueId && containerRef.current) {
      const issue = issues.find(i => i.id === selectedIssueId);
      if (issue?.location) {
        const pageEl = containerRef.current.querySelector(
          `[data-page-number="${issue.location.pageNumber}"]`
        );
        pageEl?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, [selectedIssueId, issues]);

  // Scroll to a specific page (used by field audit panel)
  useEffect(() => {
    if (scrollToPage && containerRef.current) {
      const pageEl = containerRef.current.querySelector(
        `[data-page-number="${scrollToPage}"]`
      );
      pageEl?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [scrollToPage]);

  // Zoom controls
  const zoomIn = useCallback(() => {
    setScale(s => Math.min(2, s + 0.25));
  }, []);

  const zoomOut = useCallback(() => {
    setScale(s => Math.max(0.5, s - 0.25));
  }, []);

  // Handle add issue button click
  const handleAddIssueClick = useCallback(() => {
    if (isAddingIssue) {
      onCancelAddIssue();
    } else {
      // Activate drawing mode by calling with empty documentId
      // This triggers parent component to set isAddingIssue to true
      onAddIssueWithLocation({
        documentId: "",
        documentName: "",
        pageNumber: 0,
        boundingBox: { x: 0, y: 0, width: 0, height: 0 },
      });
    }
  }, [isAddingIssue, onCancelAddIssue, onAddIssueWithLocation]);

  // Empty state
  if (!form) {
    return (
      <div className="flex h-full items-center justify-center bg-muted/30">
        <div className="text-center">
          <FileText className="mx-auto h-12 w-12 text-muted-foreground/30" />
          <p className="mt-2 text-sm text-muted-foreground">
            Select a form to preview
          </p>
        </div>
      </div>
    );
  }

  // Generating state
  if (form.status === "generating") {
    return (
      <div className="flex h-full items-center justify-center bg-muted/30">
        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />
          <p className="mt-3 text-sm font-medium text-foreground">
            Generating {form.name}...
          </p>
          <p className="mt-1 text-xs text-muted-foreground">This may take a moment</p>
        </div>
      </div>
    );
  }

  // Error state
  if (form.status === "error") {
    return (
      <div className="flex h-full items-center justify-center bg-muted/30">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertCircle className="h-6 w-6 text-destructive" />
          </div>
          <p className="mt-3 text-sm font-medium text-foreground">Failed to generate form</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {form.errorMessage || "An unexpected error occurred"}
          </p>
        </div>
      </div>
    );
  }

  // No PDF data
  if (!pdfSrc) {
    return (
      <div className="flex h-full items-center justify-center bg-muted/30">
        <p className="text-sm text-muted-foreground">PDF not available</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-muted/50 px-4 py-2">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">{form.name}</span>
        </div>
        <div className="flex items-center gap-2">
          {/* Zoom controls */}
          <div className="flex items-center gap-1 rounded border border-border bg-background px-1">
            <button
              onClick={zoomOut}
              disabled={scale <= 0.5}
              className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-50"
              title="Zoom out"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-12 text-center text-xs font-medium text-foreground">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={zoomIn}
              disabled={scale >= 2}
              className="p-1 text-muted-foreground hover:text-foreground disabled:opacity-50"
              title="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          {!isReadOnly && (
            <button
              onClick={handleAddIssueClick}
              className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                isAddingIssue
                  ? "bg-amber-500 text-white hover:bg-amber-600"
                  : "border border-border bg-background text-foreground hover:bg-muted"
              }`}
            >
              <Plus className="h-3 w-3" />
              {isAddingIssue ? "Cancel" : "Add Issue"}
            </button>
          )}
          <button
            onClick={() => onDownload(form.id)}
            className="flex items-center gap-1.5 rounded border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted"
          >
            <Download className="h-3 w-3" />
            Download
          </button>
          {form.pdfUrl && (
            <a
              href={form.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted"
            >
              <ExternalLink className="h-3 w-3" />
              Open in Tab
            </a>
          )}
        </div>
      </div>

      {/* Adding issue hint */}
      {isAddingIssue && (
        <div className="bg-amber-500/10 border-b border-amber-500/30 px-4 py-2">
          <p className="text-xs text-amber-700">
            Click and drag on the PDF to highlight an area for the issue, or click Cancel to exit.
          </p>
        </div>
      )}

      {/* PDF content */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto bg-muted/50 p-4 min-h-0"
      >
        {/* Loading state */}
        {isLoading && (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
              <p className="mt-2 text-sm text-muted-foreground">Loading PDF...</p>
            </div>
          </div>
        )}

        {/* Load error state */}
        {loadError && (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                <AlertCircle className="h-6 w-6 text-destructive" />
              </div>
              <p className="mt-3 text-sm font-medium text-foreground">Failed to load PDF</p>
              <p className="mt-1 text-xs text-muted-foreground">{loadError}</p>
            </div>
          </div>
        )}

        {/* PDF Document */}
        <Document
          file={pdfSrc}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          loading={null}
          error={null}
          className="flex flex-col items-center"
        >
          {!isLoading && !loadError && numPages > 0 && (
            Array.from({ length: numPages }, (_, i) => (
              <PDFPage
                key={i + 1}
                pageNumber={i + 1}
                scale={scale}
                documentId={form.id}
                issues={issues}
                selectedIssueId={selectedIssueId}
                isAddingIssue={isAddingIssue}
                isReadOnly={isReadOnly}
                onSelectIssue={onSelectIssue}
                onDrawComplete={handleDrawComplete}
                onAddComment={onAddComment}
                onDeleteComment={onDeleteComment}
                onToggleIssueStatus={onToggleIssueStatus}
              />
            ))
          )}
        </Document>
      </div>
    </div>
  );
};

export default PDFViewer;
