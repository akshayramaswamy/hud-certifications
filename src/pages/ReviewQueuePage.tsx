// Review Queue Page
// Compliance review queue with queue rail + two-panel work area

import { useState, useMemo } from "react";
import DashboardLayout from "@/layouts/DashboardLayout";
import ReviewQueueRail from "@/components/review-queue/ReviewQueueRail";
import ReviewQueueWorkArea from "@/components/review-queue/ReviewQueueWorkArea";
import { useReviewQueue } from "@/hooks/useReviewQueue";

const ReviewQueuePage = () => {
  const {
    filteredItems,
    selectedCertId,
    selectedItem,
    filterStatus,
    counts,
    selectCert,
    nextCert,
    prevCert,
    setFilter,
  } = useReviewQueue();

  const [railCollapsed, setRailCollapsed] = useState(true);

  const certIndex = useMemo(
    () => filteredItems.findIndex((i) => i.certificationId === selectedCertId),
    [filteredItems, selectedCertId]
  );

  return (
    <DashboardLayout>
      <div className="flex h-[calc(100vh-64px)] bg-background">
        <ReviewQueueRail
          items={filteredItems}
          selectedCertId={selectedCertId}
          filterStatus={filterStatus}
          counts={counts}
          onSelectCert={selectCert}
          onSetFilter={setFilter}
          collapsed={railCollapsed}
          onToggleCollapsed={() => setRailCollapsed(!railCollapsed)}
        />
        <ReviewQueueWorkArea
          selectedItem={selectedItem}
          onNextCert={nextCert}
          onPrevCert={prevCert}
          certIndex={certIndex}
          certCount={filteredItems.length}
        />
      </div>
    </DashboardLayout>
  );
};

export default ReviewQueuePage;
