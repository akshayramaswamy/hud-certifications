// FormList Component
// Left panel showing list of draft forms grouped by category

import { File, Check, AlertCircle, Loader2, RefreshCw, FileText, FolderOpen } from "lucide-react";
import { DraftForm, FormCategory } from "@/data/forms/form-types";

interface FormListProps {
  forms: DraftForm[];
  selectedFormId: string | null;
  onSelectForm: (formId: string) => void;
  onRegenerateForm: (formId: string) => void;
}

const categoryLabels: Record<FormCategory, string> = {
  "lihtc-rightsource": "Section 8 PBRA — HUD Forms (HUD-50059)",
  "supporting-evidence": "Supporting Evidence",
  "third-party-verification": "Third-Party Verifications",
};

const FormList = ({
  forms,
  selectedFormId,
  onSelectForm,
  onRegenerateForm,
}: FormListProps) => {
  const getStatusIcon = (status: DraftForm["status"]) => {
    switch (status) {
      case "ready":
        return (
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-status-new">
            <Check className="h-3 w-3 text-white" strokeWidth={3} />
          </div>
        );
      case "generating":
        return (
          <div className="flex h-5 w-5 items-center justify-center">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        );
      case "error":
        return (
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-destructive">
            <AlertCircle className="h-3 w-3 text-white" />
          </div>
        );
    }
  };

  const getStatusLabel = (status: DraftForm["status"]) => {
    switch (status) {
      case "ready":
        return <span className="text-xs text-status-new">Ready</span>;
      case "generating":
        return <span className="text-xs text-muted-foreground">Generating...</span>;
      case "error":
        return <span className="text-xs text-destructive">Error</span>;
    }
  };

  // Group forms by category
  const rightsourceForms = forms.filter((f) => f.category === "lihtc-rightsource");
  const supportingForms = forms.filter((f) => f.category === "supporting-evidence");
  const uncategorizedForms = forms.filter((f) => !f.category);

  const renderFormCard = (form: DraftForm) => (
    <div
      key={form.id}
      onClick={() => onSelectForm(form.id)}
      className={`group cursor-pointer rounded-lg border p-3 transition-all ${
        selectedFormId === form.id
          ? "border-primary bg-primary/5"
          : "border-border bg-background hover:border-primary/50 hover:bg-muted/50"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded bg-muted">
          <File className="h-4 w-4 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-medium text-foreground truncate">
              {form.name}
            </h3>
            {getStatusIcon(form.status)}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{form.applicant}</p>
          <div className="mt-1.5 flex items-center justify-between">
            <p className="text-xs text-muted-foreground/70 truncate">
              {form.description}
            </p>
            {getStatusLabel(form.status)}
          </div>
        </div>
      </div>

      {/* Regenerate button on hover for error state */}
      {form.status === "error" && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRegenerateForm(form.id);
          }}
          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded border border-border bg-background px-2 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <RefreshCw className="h-3 w-3" />
          Retry Generation
        </button>
      )}
    </div>
  );

  const renderCategorySection = (
    category: FormCategory,
    categoryForms: DraftForm[],
    icon: React.ReactNode
  ) => {
    if (categoryForms.length === 0) return null;

    return (
      <div className="mb-4">
        <div className="flex items-center gap-2 px-3 py-2 border-b border-border bg-muted/30">
          {icon}
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {categoryLabels[category]}
          </h4>
          <span className="ml-auto text-xs text-muted-foreground">
            {categoryForms.filter((f) => f.status === "ready").length}/{categoryForms.length}
          </span>
        </div>
        <div className="flex flex-col gap-2 p-3">
          {categoryForms.map(renderFormCard)}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col">
      {renderCategorySection(
        "lihtc-rightsource",
        rightsourceForms,
        <FileText className="h-4 w-4 text-primary" />
      )}
      {renderCategorySection(
        "supporting-evidence",
        supportingForms,
        <FolderOpen className="h-4 w-4 text-muted-foreground" />
      )}
      {uncategorizedForms.length > 0 && (
        <div className="flex flex-col gap-2 p-3">
          {uncategorizedForms.map(renderFormCard)}
        </div>
      )}
    </div>
  );
};

export default FormList;
