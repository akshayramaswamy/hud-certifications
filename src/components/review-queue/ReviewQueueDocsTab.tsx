import { useState } from "react";
import { ChevronDown, ChevronRight, FileText } from "lucide-react";
import { DraftForm } from "@/data/forms/form-types";

interface ReviewQueueDocsTabProps {
  forms: DraftForm[];
  onViewDocument: (formId: string) => void;
}

const SECTIONS = [
  { key: "lihtc-rightsource", label: "HUD Forms (50059 / 9887)" },
  { key: "supporting-evidence", label: "Supporting Documents" },
  { key: "third-party-verification", label: "Third Party Verifications" },
] as const;

const ReviewQueueDocsTab = ({ forms, onViewDocument }: ReviewQueueDocsTabProps) => {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggle = (key: string) =>
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="flex-1 overflow-y-auto">
      {SECTIONS.map(({ key, label }) => {
        const sectionForms = forms.filter((f) => f.category === key);
        const isCollapsed = collapsed[key] ?? false;

        return (
          <div key={key} className="border-b border-border">
            <button
              onClick={() => toggle(key)}
              className="flex w-full items-center gap-2 px-4 py-2.5 hover:bg-muted/30"
            >
              {isCollapsed ? (
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              )}
              <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {label}
              </span>
              <span className="text-[10px] text-muted-foreground">
                ({sectionForms.length})
              </span>
            </button>

            {!isCollapsed && (
              <div className="px-3 pb-2 space-y-0.5">
                {sectionForms.map((form) => (
                  <button
                    key={form.id}
                    onClick={() => onViewDocument(form.id)}
                    className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left transition-colors hover:bg-muted/50 text-foreground"
                  >
                    <FileText className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                    <span className="flex-1 truncate text-xs">{form.name}</span>
                    <div
                      className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${
                        form.status === "ready"
                          ? "bg-green-500"
                          : form.status === "generating"
                          ? "bg-amber-500"
                          : "bg-destructive"
                      }`}
                    />
                  </button>
                ))}
                {sectionForms.length === 0 && (
                  <p className="text-xs text-muted-foreground py-2 px-2">
                    No documents
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ReviewQueueDocsTab;
