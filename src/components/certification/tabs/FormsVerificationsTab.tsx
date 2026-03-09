import { useState, useEffect } from "react";
import DraftFormsTab from "../DraftFormsTab";
import ThirdPartyVerificationsTab from "../ThirdPartyVerificationsTab";

interface FormsVerificationsTabProps {
  defaultSection?: "forms" | "verifications";
}

const FormsVerificationsTab = ({
  defaultSection = "forms",
}: FormsVerificationsTabProps) => {
  const [activeSection, setActiveSection] = useState<"forms" | "verifications">(defaultSection);

  // Sync with defaultSection prop changes
  useEffect(() => {
    setActiveSection(defaultSection);
  }, [defaultSection]);

  return (
    <div className="flex h-full flex-col">
      {/* Attached sub-navigation panel */}
      <div className="border-b border-border bg-muted/40 px-4 py-3">
        <div className="inline-flex items-center gap-1 rounded-lg bg-muted p-1">
          <button
            className={`rounded-md px-4 py-2 text-sm transition-colors ${
              activeSection === "forms"
                ? "bg-primary-light text-primary-light-foreground font-semibold"
                : "font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
            onClick={() => setActiveSection("forms")}
          >
            Forms
          </button>
          <button
            className={`rounded-md px-4 py-2 text-sm transition-colors ${
              activeSection === "verifications"
                ? "bg-primary-light text-primary-light-foreground font-semibold"
                : "font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
            onClick={() => setActiveSection("verifications")}
          >
            Third Party Verifications
          </button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden">
        {activeSection === "forms" && (
          <DraftFormsTab onNavigateToVerifications={() => setActiveSection("verifications")} />
        )}
        {activeSection === "verifications" && <ThirdPartyVerificationsTab />}
      </div>
    </div>
  );
};

export default FormsVerificationsTab;
