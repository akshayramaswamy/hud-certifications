// PDFToolbar Component
// Toolbar with zoom controls and "Add Issue" mode toggle

import { ZoomIn, ZoomOut, Plus, MousePointer2 } from "lucide-react";

interface PDFToolbarProps {
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  isAddingIssue: boolean;
  onToggleAddIssue: () => void;
  isReadOnly?: boolean;
}

const PDFToolbar = ({
  scale,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  isAddingIssue,
  onToggleAddIssue,
  isReadOnly = false,
}: PDFToolbarProps) => {
  const zoomPercentage = Math.round(scale * 100);

  return (
    <div className="flex items-center justify-between border-b border-border bg-muted/50 px-3 py-2">
      {/* Zoom controls */}
      <div className="flex items-center gap-1">
        <button
          onClick={onZoomOut}
          disabled={scale <= 0.5}
          className="flex h-7 w-7 items-center justify-center rounded hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          title="Zoom out"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          onClick={onResetZoom}
          className="min-w-[48px] rounded px-2 py-1 text-xs font-medium text-foreground hover:bg-muted"
          title="Reset zoom"
        >
          {zoomPercentage}%
        </button>
        <button
          onClick={onZoomIn}
          disabled={scale >= 2}
          className="flex h-7 w-7 items-center justify-center rounded hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          title="Zoom in"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
      </div>

      {/* Add Issue mode toggle */}
      {!isReadOnly && (
        <button
          onClick={onToggleAddIssue}
          className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
            isAddingIssue
              ? "bg-amber-500 text-white hover:bg-amber-600"
              : "border border-border bg-background text-foreground hover:bg-muted"
          }`}
        >
          {isAddingIssue ? (
            <>
              <MousePointer2 className="h-3.5 w-3.5" />
              Draw Region...
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" />
              Add Issue
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default PDFToolbar;
