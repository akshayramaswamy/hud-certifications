// useReviewQueue Hook
// Manages queue navigation state for the compliance review queue

import { useState, useMemo, useCallback } from "react";
import { reviewQueueItems, ReviewQueueItem, ReviewStatus } from "@/data/review-queue-data";

type FilterStatus = "all" | "pending" | "completed";

interface UseReviewQueueReturn {
  items: ReviewQueueItem[];
  filteredItems: ReviewQueueItem[];
  selectedCertId: string;
  selectedItem: ReviewQueueItem | null;
  filterStatus: FilterStatus;
  counts: { all: number; pending: number; completed: number };
  selectCert: (id: string) => void;
  nextCert: () => void;
  prevCert: () => void;
  setFilter: (status: FilterStatus) => void;
}

export function useReviewQueue(): UseReviewQueueReturn {
  const [selectedCertId, setSelectedCertId] = useState<string>(
    reviewQueueItems[0]?.certificationId || ""
  );
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");

  const counts = useMemo(() => ({
    all: reviewQueueItems.length,
    pending: reviewQueueItems.filter((i) => i.reviewStatus !== "completed").length,
    completed: reviewQueueItems.filter((i) => i.reviewStatus === "completed").length,
  }), []);

  const filteredItems = useMemo(() => {
    if (filterStatus === "all") return reviewQueueItems;
    if (filterStatus === "completed") return reviewQueueItems.filter((i) => i.reviewStatus === "completed");
    return reviewQueueItems.filter((i) => i.reviewStatus !== "completed");
  }, [filterStatus]);

  const selectedItem = useMemo(
    () => reviewQueueItems.find((i) => i.certificationId === selectedCertId) || null,
    [selectedCertId]
  );

  const selectCert = useCallback((id: string) => {
    setSelectedCertId(id);
  }, []);

  const nextCert = useCallback(() => {
    const idx = filteredItems.findIndex((i) => i.certificationId === selectedCertId);
    if (idx < filteredItems.length - 1) {
      setSelectedCertId(filteredItems[idx + 1].certificationId);
    }
  }, [filteredItems, selectedCertId]);

  const prevCert = useCallback(() => {
    const idx = filteredItems.findIndex((i) => i.certificationId === selectedCertId);
    if (idx > 0) {
      setSelectedCertId(filteredItems[idx - 1].certificationId);
    }
  }, [filteredItems, selectedCertId]);

  const setFilter = useCallback((status: FilterStatus) => {
    setFilterStatus(status);
  }, []);

  return {
    items: reviewQueueItems,
    filteredItems,
    selectedCertId,
    selectedItem,
    filterStatus,
    counts,
    selectCert,
    nextCert,
    prevCert,
    setFilter,
  };
}
