// FormViewer Component
// Right panel showing PDF preview

import { FileText, AlertCircle, Loader2, Download, ExternalLink } from "lucide-react";
import { DraftForm } from "@/data/forms/form-types";

interface FormViewerProps {
  form: DraftForm | null;
  onDownload: (formId: string) => void;
}

const FormViewer = ({ form, onDownload }: FormViewerProps) => {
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

  if (form.status === "generating") {
    return (
      <div className="flex h-full items-center justify-center bg-muted/30">
        <div className="text-center">
          <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />
          <p className="mt-3 text-sm font-medium text-foreground">
            Generating {form.name}...
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            This may take a moment
          </p>
        </div>
      </div>
    );
  }

  if (form.status === "error") {
    return (
      <div className="flex h-full items-center justify-center bg-muted/30">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertCircle className="h-6 w-6 text-destructive" />
          </div>
          <p className="mt-3 text-sm font-medium text-foreground">
            Failed to generate form
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {form.errorMessage || "An unexpected error occurred"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Viewer header */}
      <div className="flex items-center justify-between border-b border-border bg-muted/50 px-4 py-2">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">{form.name}</span>
        </div>
        <div className="flex items-center gap-2">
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

      {/* PDF viewer */}
      <div className="flex-1 bg-muted/30">
        {form.pdfUrl ? (
          <iframe
            src={form.pdfUrl}
            className="h-full w-full"
            title={form.name}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-muted-foreground">
              PDF not available
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FormViewer;
