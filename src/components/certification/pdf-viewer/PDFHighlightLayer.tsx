// PDFHighlightLayer Component
// SVG overlay rendering numbered comment pins for issues with popovers

import { useState, useRef, useEffect } from "react";
import { Issue } from "@/types/review";
import IssuePopover from "../review/IssuePopover";

interface PDFHighlightLayerProps {
  issues: Issue[];
  pageNumber: number;
  documentId: string;
  selectedIssueId: string | null;
  onSelectIssue: (issueId: string) => void;
  onAddComment: (issueId: string, text: string) => void;
  onDeleteComment: (issueId: string, commentId: string) => void;
  onToggleIssueStatus: (issueId: string) => void;
  isReadOnly?: boolean;
}

const PDFHighlightLayer = ({
  issues,
  pageNumber,
  documentId,
  selectedIssueId,
  onSelectIssue,
  onAddComment,
  onDeleteComment,
  onToggleIssueStatus,
  isReadOnly = false,
}: PDFHighlightLayerProps) => {
  const [popoverIssueId, setPopoverIssueId] = useState<string | null>(null);
  const [popoverPosition, setPopoverPosition] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter issues that have locations on this page
  const pageIssues = issues.filter(
    (issue) =>
      issue.location &&
      issue.location.documentId === documentId &&
      issue.location.pageNumber === pageNumber
  );

  // Close popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setPopoverIssueId(null);
      }
    };

    if (popoverIssueId) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [popoverIssueId]);

  // Close popover when selected issue changes externally
  useEffect(() => {
    if (selectedIssueId && selectedIssueId !== popoverIssueId) {
      setPopoverIssueId(null);
    }
  }, [selectedIssueId]);

  if (pageIssues.length === 0) {
    return null;
  }

  // Get issue number within its status group (1-based) for sequential numbering
  // Unresolved issues: 1, 2, 3... Resolved issues: 1, 2, 3...
  const getIssueNumber = (issueId: string) => {
    const issue = issues.find((i) => i.id === issueId);
    if (!issue) return 0;

    // Get the list of issues with the same status
    const unresolvedIssues = issues.filter((i) => i.status === "open");
    const resolvedIssues = issues.filter((i) => i.status === "resolved");
    const sameStatusIssues = issue.status === "open" ? unresolvedIssues : resolvedIssues;
    return sameStatusIssues.findIndex((i) => i.id === issueId) + 1;
  };

  const handlePinClick = (e: React.MouseEvent, issue: Issue) => {
    e.stopPropagation();

    // Toggle popover
    if (popoverIssueId === issue.id) {
      setPopoverIssueId(null);
      setPopoverPosition(null);
    } else {
      const rect = (e.currentTarget as SVGElement).getBoundingClientRect();
      const containerRect = containerRef.current?.getBoundingClientRect();

      if (containerRect) {
        setPopoverPosition({
          x: rect.left - containerRect.left + rect.width / 2,
          y: rect.top - containerRect.top + rect.height / 2,
        });
      }
      setPopoverIssueId(issue.id);
      onSelectIssue(issue.id);
    }
  };

  const handleClosePopover = () => {
    setPopoverIssueId(null);
    setPopoverPosition(null);
  };

  const popoverIssue = popoverIssueId
    ? pageIssues.find((i) => i.id === popoverIssueId)
    : null;

  return (
    <div ref={containerRef} className="absolute inset-0 h-full w-full" style={{ zIndex: 10 }}>
      <svg className="absolute inset-0 h-full w-full pointer-events-none">
        {pageIssues.map((issue) => {
          const { boundingBox } = issue.location!;
          const isSelected = selectedIssueId === issue.id;
          const isPopoverOpen = popoverIssueId === issue.id;
          const isResolved = issue.status === "resolved";
          const issueNumber = getIssueNumber(issue.id);

          // Pin positioned at center of original bounding box
          const pinX = boundingBox.x + boundingBox.width / 2;
          const pinY = boundingBox.y + boundingBox.height / 2;

          // Determine styling based on state
          let fillColor: string;
          let strokeColor: string;

          if (isResolved) {
            fillColor = "#22c55e"; // green-500
            strokeColor = "#16a34a"; // green-600
          } else if (isSelected || isPopoverOpen) {
            fillColor = "#f59e0b"; // amber-500
            strokeColor = "#d97706"; // amber-600
          } else {
            fillColor = "#fbbf24"; // amber-400
            strokeColor = "#f59e0b"; // amber-500
          }

          return (
            <g
              key={issue.id}
              className="cursor-pointer pointer-events-auto"
              onClick={(e) => handlePinClick(e, issue)}
            >
              {/* Pin circle */}
              <circle
                cx={`${pinX}%`}
                cy={`${pinY}%`}
                r="14"
                fill={fillColor}
                stroke={strokeColor}
                strokeWidth={isSelected || isPopoverOpen ? 3 : 2}
                className="transition-all duration-150"
              />
              {/* Pin number */}
              <text
                x={`${pinX}%`}
                y={`${pinY}%`}
                textAnchor="middle"
                dominantBaseline="central"
                fill="white"
                fontSize="11"
                fontWeight="600"
                className="pointer-events-none select-none"
              >
                {issueNumber}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Issue Popover */}
      {popoverIssue && popoverPosition && containerRef.current && (
        <IssuePopover
          issue={popoverIssue}
          issueNumber={getIssueNumber(popoverIssue.id)}
          position={popoverPosition}
          containerRect={containerRef.current.getBoundingClientRect()}
          onClose={handleClosePopover}
          onAddComment={onAddComment}
          onDeleteComment={onDeleteComment}
          onToggleStatus={onToggleIssueStatus}
          isReadOnly={isReadOnly}
        />
      )}
    </div>
  );
};

export default PDFHighlightLayer;
