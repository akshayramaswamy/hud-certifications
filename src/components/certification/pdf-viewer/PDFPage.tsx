// PDFPage Component
// Single page wrapper with highlight and drawing overlays

import { forwardRef } from "react";
import { Page } from "react-pdf";
import { Issue, BoundingBox } from "@/types/review";
import PDFHighlightLayer from "./PDFHighlightLayer";
import PDFDrawingLayer from "./PDFDrawingLayer";

interface PDFPageProps {
  pageNumber: number;
  scale: number;
  documentId: string;
  issues: Issue[];
  selectedIssueId: string | null;
  isAddingIssue: boolean;
  isReadOnly?: boolean;
  onSelectIssue: (issueId: string) => void;
  onDrawComplete: (pageNumber: number, boundingBox: BoundingBox) => void;
  onAddComment: (issueId: string, text: string) => void;
  onDeleteComment: (issueId: string, commentId: string) => void;
  onToggleIssueStatus: (issueId: string) => void;
}

const PDFPage = forwardRef<HTMLDivElement, PDFPageProps>(
  (
    {
      pageNumber,
      scale,
      documentId,
      issues,
      selectedIssueId,
      isAddingIssue,
      isReadOnly = false,
      onSelectIssue,
      onDrawComplete,
      onAddComment,
      onDeleteComment,
      onToggleIssueStatus,
    },
    ref
  ) => {
    const handleDrawComplete = (boundingBox: BoundingBox) => {
      onDrawComplete(pageNumber, boundingBox);
    };

    return (
      <div
        ref={ref}
        className="relative mb-4 shadow-lg"
        data-page-number={pageNumber}
      >
        <Page
          pageNumber={pageNumber}
          scale={scale}
          devicePixelRatio={window.devicePixelRatio || 1}
          renderTextLayer={false}
          renderAnnotationLayer={false}
          className="bg-white"
        />

        {/* Highlight layer for existing issues */}
        <PDFHighlightLayer
          issues={issues}
          pageNumber={pageNumber}
          documentId={documentId}
          selectedIssueId={selectedIssueId}
          onSelectIssue={onSelectIssue}
          onAddComment={onAddComment}
          onDeleteComment={onDeleteComment}
          onToggleIssueStatus={onToggleIssueStatus}
          isReadOnly={isReadOnly}
        />

        {/* Drawing layer for adding new issues */}
        <PDFDrawingLayer
          isActive={isAddingIssue}
          onDrawComplete={handleDrawComplete}
        />
      </div>
    );
  }
);

PDFPage.displayName = "PDFPage";

export default PDFPage;
