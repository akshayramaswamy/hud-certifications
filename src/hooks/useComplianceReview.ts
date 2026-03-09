// useComplianceReview Hook
// Manages compliance review state with localStorage persistence

import { useState, useEffect, useCallback } from "react";
import { ReviewState, ReviewStatus, Issue, PDFLocation, Comment } from "@/types/review";
import { mockReviewState } from "@/data/review-data";

const STORAGE_KEY = "elise-compliance-review-state";

interface UseComplianceReviewReturn {
  reviewState: ReviewState;
  openIssuesCount: number;
  issues: Issue[];

  // Status actions
  setStatus: (status: ReviewStatus) => void;

  // Issue actions
  addIssue: (text: string) => void;
  addIssueWithLocation: (text: string, location: PDFLocation) => void;
  importIssues: (newIssues: { text: string; pageNumber?: number }[]) => void;
  toggleIssueStatus: (issueId: string) => void;

  // Comment actions
  addComment: (issueId: string, text: string, author?: string) => void;
  deleteComment: (issueId: string, commentId: string) => void;

  // Selection and drawing state
  selectedIssueId: string | null;
  isAddingIssue: boolean;
  selectIssue: (id: string | null) => void;
  setAddingIssue: (isAdding: boolean) => void;
  pendingLocation: PDFLocation | null;
  setPendingLocation: (location: PDFLocation | null) => void;

  // Utility
  resetToDefault: () => void;
  isReadOnly: boolean;
}

export function useComplianceReview(certificationId: string = "489"): UseComplianceReviewReturn {
  const [reviewState, setReviewState] = useState<ReviewState>(() => {
    // Try to load from localStorage first
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        console.error("Failed to parse stored review state:", e);
      }
    }
    // Fall back to mock data (works for any certification)
    return { ...mockReviewState, certificationId };
  });

  // Selection and drawing state
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [isAddingIssue, setIsAddingIssue] = useState(false);
  const [pendingLocation, setPendingLocation] = useState<PDFLocation | null>(null);

  // Persist to localStorage on changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reviewState));
  }, [reviewState]);

  // Computed values
  const openIssuesCount = reviewState.issues.filter((i) => i.status === "open").length;
  const issues = reviewState.issues;
  const isReadOnly = false;

  // Status actions
  const setStatus = useCallback((status: ReviewStatus) => {
    setReviewState((prev) => ({ ...prev, status }));
  }, []);

  // Selection actions
  const selectIssue = useCallback((id: string | null) => {
    setSelectedIssueId(id);
  }, []);

  const setAddingIssue = useCallback((isAdding: boolean) => {
    setIsAddingIssue(isAdding);
    if (!isAdding) {
      setPendingLocation(null);
    }
  }, []);

  // Issue actions
  const addIssue = useCallback((text: string) => {
    const newIssue: Issue = {
      id: `issue-${Date.now()}`,
      text,
      status: "open",
      source: "internal",
      createdAt: new Date().toISOString(),
      comments: [],
    };
    setReviewState((prev) => ({
      ...prev,
      issues: [...prev.issues, newIssue],
    }));
  }, []);

  const addIssueWithLocation = useCallback((text: string, location: PDFLocation) => {
    const newIssue: Issue = {
      id: `issue-${Date.now()}`,
      text,
      status: "open",
      source: "internal",
      createdAt: new Date().toISOString(),
      location,
      comments: [],
    };
    setReviewState((prev) => ({
      ...prev,
      issues: [...prev.issues, newIssue],
    }));
    setIsAddingIssue(false);
    setPendingLocation(null);
    setSelectedIssueId(newIssue.id);
  }, []);

  const importIssues = useCallback((newIssues: { text: string; pageNumber?: number }[]) => {
    const issuesWithIds: Issue[] = newIssues.map((issue) => ({
      id: `issue-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      text: issue.text,
      status: "open" as const,
      source: "imported" as const,
      createdAt: new Date().toISOString(),
      comments: [],
    }));

    setReviewState((prev) => ({
      ...prev,
      issues: [...prev.issues, ...issuesWithIds],
    }));
  }, []);

  const toggleIssueStatus = useCallback((issueId: string) => {
    setReviewState((prev) => ({
      ...prev,
      issues: prev.issues.map((issue) => {
        if (issue.id !== issueId) return issue;
        return {
          ...issue,
          status: issue.status === "open" ? "resolved" : "open",
          resolvedAt: issue.status === "open" ? new Date().toISOString() : undefined,
        };
      }),
    }));
  }, []);

  // Comment actions
  const addComment = useCallback((issueId: string, text: string, author: string = "Current User") => {
    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      issueId,
      text,
      author,
      createdAt: new Date().toISOString(),
    };

    setReviewState((prev) => ({
      ...prev,
      issues: prev.issues.map((issue) => {
        if (issue.id !== issueId) return issue;
        return {
          ...issue,
          comments: [...(issue.comments || []), newComment],
        };
      }),
    }));
  }, []);

  const deleteComment = useCallback((issueId: string, commentId: string) => {
    setReviewState((prev) => ({
      ...prev,
      issues: prev.issues.map((issue) => {
        if (issue.id !== issueId) return issue;
        return {
          ...issue,
          comments: (issue.comments || []).filter((c) => c.id !== commentId),
        };
      }),
    }));
  }, []);

  // Reset to default state
  const resetToDefault = useCallback(() => {
    setReviewState({ ...mockReviewState, certificationId });
  }, [certificationId]);

  return {
    reviewState,
    openIssuesCount,
    issues,
    setStatus,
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
    resetToDefault,
    isReadOnly,
  };
}
