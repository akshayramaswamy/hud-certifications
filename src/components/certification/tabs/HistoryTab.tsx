import { useState, useEffect } from "react";
import TimelineTab from "../TimelineTab";
import PriorRecertificationsTab from "../PriorRecertificationsTab";

interface HistoryTabProps {
  defaultSection?: "timeline" | "prior-recerts";
}

const HistoryTab = ({
  defaultSection = "prior-recerts",
}: HistoryTabProps) => {
  const [activeSection, setActiveSection] = useState<"timeline" | "prior-recerts">(defaultSection);

  // Sync with defaultSection prop changes
  useEffect(() => {
    setActiveSection(defaultSection);
  }, [defaultSection]);

  return (
    <div>
      {/* Attached sub-navigation panel */}
      <div className="border-b border-border bg-muted/40 px-4 py-3">
        <div className="inline-flex items-center gap-1 rounded-lg bg-muted p-1">
          <button
            className={`rounded-md px-4 py-2 text-sm transition-colors ${
              activeSection === "prior-recerts"
                ? "bg-primary-light text-primary-light-foreground font-semibold"
                : "font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
            onClick={() => setActiveSection("prior-recerts")}
          >
            Prior Recertifications
          </button>
          <button
            className={`rounded-md px-4 py-2 text-sm transition-colors ${
              activeSection === "timeline"
                ? "bg-primary-light text-primary-light-foreground font-semibold"
                : "font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
            onClick={() => setActiveSection("timeline")}
          >
            Timeline
          </button>
        </div>
      </div>

      <div className="p-4">
        {activeSection === "timeline" && <TimelineTab />}
        {activeSection === "prior-recerts" && <PriorRecertificationsTab />}
      </div>
    </div>
  );
};

export default HistoryTab;
