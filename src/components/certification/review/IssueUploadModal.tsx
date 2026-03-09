// IssueUploadModal Component
// Modal for uploading issues from external files

import { useState, useRef, useCallback } from "react";
import { Upload, FileText, X, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ParsedIssue {
  text: string;
  pageNumber?: number;
}

interface IssueUploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (issues: ParsedIssue[]) => void;
}

const IssueUploadModal = ({
  open,
  onOpenChange,
  onImport,
}: IssueUploadModalProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [parsedIssues, setParsedIssues] = useState<ParsedIssue[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetState = useCallback(() => {
    setFile(null);
    setParsedIssues([]);
    setError(null);
    setIsDragging(false);
  }, []);

  const handleClose = () => {
    resetState();
    onOpenChange(false);
  };

  const parseFile = async (file: File) => {
    setError(null);
    const extension = file.name.split(".").pop()?.toLowerCase();

    try {
      const text = await file.text();

      if (extension === "json") {
        const data = JSON.parse(text);
        // Support both array of strings and array of objects with text property
        const issues: ParsedIssue[] = (Array.isArray(data) ? data : [data]).map(
          (item: string | { text: string; pageNumber?: number }) => {
            if (typeof item === "string") {
              return { text: item };
            }
            return { text: item.text, pageNumber: item.pageNumber };
          }
        );
        setParsedIssues(issues);
      } else if (extension === "csv" || extension === "txt") {
        // Simple line-by-line parsing
        const lines = text
          .split("\n")
          .map((line) => line.trim())
          .filter((line) => line.length > 0 && !line.startsWith("#"));
        const issues: ParsedIssue[] = lines.map((line) => ({ text: line }));
        setParsedIssues(issues);
      } else {
        setError(`Unsupported file type: .${extension}. Please use JSON, CSV, or TXT.`);
        return;
      }

      setFile(file);
    } catch (e) {
      setError(`Failed to parse file: ${e instanceof Error ? e.message : "Unknown error"}`);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      parseFile(droppedFile);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      parseFile(selectedFile);
    }
  };

  const handleImport = () => {
    if (parsedIssues.length > 0) {
      onImport(parsedIssues);
      handleClose();
    }
  };

  const handleRemoveIssue = (index: number) => {
    setParsedIssues((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Upload Issues</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Drop zone / file selector */}
          {!file ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-8 cursor-pointer transition-colors ${
                isDragging
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/50 hover:bg-muted/50"
              }`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <Upload className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">
                  Drop a file here or click to browse
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Supports JSON, CSV, or TXT files
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.csv,.txt"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <>
              {/* File info */}
              <div className="flex items-center gap-3 rounded-lg border border-border bg-muted/30 px-4 py-3">
                <FileText className="h-5 w-5 text-muted-foreground" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {parsedIssues.length} issue{parsedIssues.length !== 1 ? "s" : ""} found
                  </p>
                </div>
                <button
                  onClick={resetState}
                  className="rounded p-1 hover:bg-muted"
                >
                  <X className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>

              {/* Preview list */}
              {parsedIssues.length > 0 && (
                <div className="max-h-60 overflow-y-auto rounded-lg border border-border">
                  <div className="divide-y divide-border">
                    {parsedIssues.map((issue, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3 px-3 py-2 group"
                      >
                        <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-amber-400 text-[10px] font-semibold text-white">
                          {index + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-foreground">{issue.text}</p>
                          {issue.pageNumber && (
                            <p className="text-[10px] text-muted-foreground mt-0.5">
                              Page {issue.pageNumber}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => handleRemoveIssue(index)}
                          className="opacity-0 group-hover:opacity-100 rounded p-0.5 hover:bg-muted transition-opacity"
                        >
                          <X className="h-3 w-3 text-muted-foreground" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Error message */}
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3">
              <AlertCircle className="h-4 w-4 flex-shrink-0 text-destructive mt-0.5" />
              <p className="text-xs text-destructive">{error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={parsedIssues.length === 0}
              className="rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Import {parsedIssues.length > 0 ? `${parsedIssues.length} Issue${parsedIssues.length !== 1 ? "s" : ""}` : "Issues"}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default IssueUploadModal;
