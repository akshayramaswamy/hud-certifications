// EvidenceViewer Component
// Side-by-side evidence document viewer that shows a source document (paystub, VOE, etc.)
// alongside the TIC form being reviewed

import { useState, useCallback, useMemo } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import {
  X,
  FileText,
  Loader2,
  AlertCircle,
  ZoomIn,
  Minus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { DraftForm } from "@/data/forms/form-types";

interface EvidenceViewerProps {
  form: DraftForm | null;
  onClose: () => void;
}

const EvidenceViewer = ({ form, onClose }: EvidenceViewerProps) => {
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1.2);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const pdfSrc = useMemo(() => {
    if (!form) return null;
    return form.pdfBlob ? URL.createObjectURL(form.pdfBlob) : form.pdfUrl;
  }, [form?.pdfBlob, form?.pdfUrl, form?.id]);

  const onDocumentLoadSuccess = useCallback(
    ({ numPages }: { numPages: number }) => {
      setNumPages(numPages);
      setIsLoading(false);
      setLoadError(null);
      setCurrentPage(1);
    },
    []
  );

  const onDocumentLoadError = useCallback((error: Error) => {
    setIsLoading(false);
    setLoadError(error.message || "Failed to load PDF");
  }, []);

  if (!form) {
    return null;
  }

  if (form.status === "generating") {
    return (
      <div className="flex h-full flex-col border-l border-border">
        <div className="flex items-center justify-between border-b border-border bg-muted/50 px-3 py-2">
          <span className="text-xs font-medium text-foreground">Evidence</span>
          <button onClick={onClose} className="rounded p-1 hover:bg-muted">
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (form.status === "error" || !pdfSrc) {
    return (
      <div className="flex h-full flex-col border-l border-border">
        <div className="flex items-center justify-between border-b border-border bg-muted/50 px-3 py-2">
          <span className="text-xs font-medium text-foreground">Evidence</span>
          <button onClick={onClose} className="rounded p-1 hover:bg-muted">
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-muted-foreground/50" />
            <p className="mt-2 text-xs text-muted-foreground">
              Document not available
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col border-l border-border">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-blue-50 dark:bg-blue-950/30 px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="h-3.5 w-3.5 text-blue-600 flex-shrink-0" />
          <span className="text-xs font-medium text-foreground truncate">
            {form.name}
          </span>
        </div>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {/* Zoom controls */}
          <div className="flex items-center gap-0.5 rounded border border-border bg-background px-0.5">
            <button
              onClick={() => setScale((s) => Math.max(0.5, s - 0.25))}
              disabled={scale <= 0.5}
              className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-50"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="w-8 text-center text-[10px] font-medium text-foreground">
              {Math.round(scale * 100)}%
            </span>
            <button
              onClick={() => setScale((s) => Math.min(2, s + 0.25))}
              disabled={scale >= 2}
              className="p-0.5 text-muted-foreground hover:text-foreground disabled:opacity-50"
            >
              <ZoomIn className="h-3 w-3" />
            </button>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1 hover:bg-muted"
            title="Close evidence viewer"
          >
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Evidence badge */}
      <div className="bg-blue-50 dark:bg-blue-950/30 border-b border-blue-200 dark:border-blue-900 px-3 py-1.5">
        <p className="text-[10px] text-blue-700 dark:text-blue-400">
          Source document for {form.applicant}
        </p>
      </div>

      {/* PDF content */}
      <div className="flex-1 overflow-auto bg-muted/50 p-3 min-h-0">
        {isLoading && (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {loadError && (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <AlertCircle className="mx-auto h-8 w-8 text-destructive" />
              <p className="mt-2 text-xs text-muted-foreground">{loadError}</p>
            </div>
          </div>
        )}

        <Document
          file={pdfSrc}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={onDocumentLoadError}
          loading={null}
          error={null}
          className="flex flex-col items-center"
        >
          {!isLoading &&
            !loadError &&
            numPages > 0 &&
            Array.from({ length: numPages }, (_, i) => (
              <div key={i + 1} className="mb-3 shadow-md">
                <Page
                  pageNumber={i + 1}
                  scale={scale}
                  devicePixelRatio={window.devicePixelRatio || 1}
                  renderTextLayer={false}
                  renderAnnotationLayer={false}
                  className="bg-white"
                />
              </div>
            ))}
        </Document>
      </div>

      {/* Page navigation */}
      {numPages > 1 && (
        <div className="flex items-center justify-center gap-2 border-t border-border bg-muted/50 px-3 py-1.5">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="rounded p-0.5 hover:bg-muted disabled:opacity-30"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <span className="text-[10px] text-muted-foreground">
            Page {currentPage} of {numPages}
          </span>
          <button
            onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
            disabled={currentPage >= numPages}
            className="rounded p-0.5 hover:bg-muted disabled:opacity-30"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default EvidenceViewer;
