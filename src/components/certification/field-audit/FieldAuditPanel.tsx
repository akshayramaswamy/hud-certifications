// FieldAuditPanel Component
// Structured panel showing TIC field calculation breakdowns, linked evidence, and verification status
// Supports field value overrides for compliance reviewer corrections

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Check,
  AlertTriangle,
  Clock,
  FileText,
  ExternalLink,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Minus,
  Pencil,
  RefreshCw,
  X,
} from "lucide-react";
import {
  FieldAuditData,
  AuditField,
  AuditFieldItem,
  QualificationCheck,
} from "@/data/field-audit-data";
import { FieldOverride } from "@/hooks/useFieldAudit";
import OverrideValueModal from "./OverrideValueModal";

interface FieldAuditPanelProps {
  auditData: FieldAuditData;
  selectedFieldId: string | null;
  onSelectField: (fieldId: string | null) => void;
  onOpenEvidence: (formId: string) => void;
  onNextField: () => void;
  onPrevField: () => void;
  fieldIndex: number;
  fieldCount: number;
  // Override props (optional — only provided when override system is wired)
  fieldOverrides?: Map<string, FieldOverride>;
  itemOverrides?: Map<string, FieldOverride>;
  onOverrideField?: (fieldId: string, value: number, note: string) => void;
  onOverrideItem?: (itemId: string, value: number, note: string) => void;
  onClearOverride?: (id: string) => void;
  onClearAllOverrides?: () => void;
  overrideCount?: number;
  onRegenerateForms?: () => void;
}

// Subtle status icon for summary rows — verified is quiet, only pending/missing draw attention
const StatusIcon = ({
  status,
  size = "sm",
}: {
  status: "verified" | "pending" | "missing";
  size?: "sm" | "md";
}) => {
  const sizeClass = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  switch (status) {
    case "verified":
      return <Check className={`${sizeClass} text-muted-foreground/60`} strokeWidth={2.5} />;
    case "pending":
      return <Clock className={`${sizeClass} text-amber-400`} />;
    case "missing":
      return <AlertTriangle className={`${sizeClass} text-destructive`} />;
  }
};

const CheckStatusBadge = ({
  status,
}: {
  status: "pass" | "fail" | "warning";
}) => {
  switch (status) {
    case "pass":
      return (
        <span className="inline-flex items-center rounded-full bg-green-500/10 px-2 py-0.5 text-[10px] font-semibold text-green-700">
          Pass
        </span>
      );
    case "fail":
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] font-semibold text-red-700">
          <AlertTriangle className="h-3 w-3" />
          Fail
        </span>
      );
    case "warning":
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
          <AlertTriangle className="h-3 w-3" />
          Warning
        </span>
      );
  }
};

// Individual field item (one income source / one asset)
const FieldItemCard = ({
  item,
  onOpenEvidence,
  itemOverride,
  onEditOverride,
}: {
  item: AuditFieldItem;
  onOpenEvidence: (formId: string) => void;
  itemOverride?: FieldOverride;
  onEditOverride?: () => void;
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-lg border border-border bg-card">
      {/* Item header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center gap-2 px-3 py-2.5 text-left hover:bg-muted/30"
      >
        {item.status === "verified" ? (
          <Check className="h-3 w-3 text-green-600 flex-shrink-0" strokeWidth={2.5} />
        ) : item.status === "pending" ? (
          <Clock className="h-3 w-3 text-amber-500 flex-shrink-0" />
        ) : (
          <AlertTriangle className="h-3 w-3 text-destructive flex-shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-foreground truncate">
              {item.memberName}
            </span>
            <div className="flex items-center gap-1.5 ml-2">
              {itemOverride ? (
                <div className="flex items-center gap-1">
                  <span className="text-xs font-semibold text-primary font-mono">
                    ${itemOverride.overrideValue.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-muted-foreground line-through font-mono">
                    ${item.annualAmount.toLocaleString()}
                  </span>
                </div>
              ) : (
                <span className="text-xs font-semibold text-foreground font-mono">
                  ${item.annualAmount.toLocaleString()}
                </span>
              )}
              {onEditOverride && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditOverride();
                  }}
                  className="rounded p-0.5 text-muted-foreground hover:text-primary hover:bg-primary/10"
                  title="Override value"
                >
                  <Pencil className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
          <p className="text-[10px] text-muted-foreground truncate">
            {item.source}
          </p>
          {itemOverride && (
            <p className="text-[10px] text-primary mt-0.5 truncate">
              {itemOverride.note}
            </p>
          )}
        </div>
        {expanded ? (
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
        )}
      </button>

      {/* Expanded details */}
      {expanded && (
        <div className="border-t border-border px-3 py-2.5 space-y-3">
          {/* Calculation steps */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
              Calculation
            </p>
            <div className="space-y-1 rounded bg-muted/50 p-2">
              {item.calculation.map((step, i) => (
                <div key={i}>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] text-muted-foreground">
                      {step.label}
                    </span>
                    <span className="text-[11px] font-medium text-foreground font-mono">
                      {step.value}
                    </span>
                  </div>
                  {step.detail && (
                    <p className="text-[10px] text-muted-foreground/70 ml-2 mt-0.5">
                      {step.detail}
                    </p>
                  )}
                </div>
              ))}
            </div>
            {item.methodology && (
              <p className="text-[10px] text-muted-foreground mt-1 italic">
                Method: {item.methodology}
              </p>
            )}
          </div>

          {/* Source documents */}
          {item.documents.length > 0 && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                Source Documents
              </p>
              <div className="space-y-1">
                {item.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-start gap-2 rounded border border-border bg-background px-2 py-1.5"
                  >
                    <div className={`h-1.5 w-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                      doc.status === "verified" ? "bg-green-500" : doc.status === "pending" ? "bg-amber-500" : "bg-destructive"
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-medium text-foreground truncate">
                        {doc.name}
                      </p>
                      {doc.detail && (
                        <p className="text-[10px] text-muted-foreground">
                          {doc.detail}
                        </p>
                      )}
                      {doc.receivedDate && (
                        <p className="text-[10px] text-muted-foreground">
                          Received {doc.receivedDate}
                        </p>
                      )}
                    </div>
                    {doc.formId && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenEvidence(doc.formId!);
                        }}
                        className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-primary hover:bg-primary/10"
                        title="View document"
                      >
                        <ExternalLink className="h-3 w-3" />
                        View
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {item.note && (
            <p className="text-[10px] text-amber-700 bg-amber-500/10 rounded px-2 py-1">
              {item.note}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

// Summary overview (shown when no field is selected)
const AuditSummary = ({
  auditData,
  onSelectField,
  fieldOverrides,
}: {
  auditData: FieldAuditData;
  onSelectField: (fieldId: string) => void;
  fieldOverrides?: Map<string, FieldOverride>;
}) => {
  const incomeFields = auditData.fields.filter((f) => f.category === "income");
  const assetFields = auditData.fields.filter((f) => f.category === "assets");
  const rentFields = auditData.fields.filter((f) => f.category === "rent");

  const renderFieldRow = (field: AuditField) => {
    const allVerified =
      field.items.length > 0 && field.items.every((i) => i.status === "verified");
    const hasPending = field.items.some((i) => i.status === "pending");
    const status = allVerified
      ? "verified"
      : hasPending
      ? "pending"
      : field.items.length === 0
      ? "verified"
      : "missing";

    const hasOverride = fieldOverrides?.has(field.id);

    return (
      <button
        key={field.id}
        onClick={() => onSelectField(field.id)}
        className="flex w-full items-center gap-2 rounded px-2 py-2 text-left hover:bg-muted/50 transition-colors group"
      >
        <StatusIcon status={status} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-muted-foreground font-mono">
              {field.ticLine}
            </span>
            <span className="text-xs font-medium text-foreground">
              {field.label}
            </span>
            {hasOverride && (
              <span className="rounded bg-primary/10 px-1 py-0.5 text-[9px] font-semibold text-primary">
                Edited
              </span>
            )}
          </div>
        </div>
        <span className="text-xs font-semibold text-foreground font-mono">
          ${field.formValue.toLocaleString()}
        </span>
        {field.hasDiscrepancy && (
          <AlertTriangle className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
        )}
        <ArrowRight className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
      </button>
    );
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Verification progress */}
      <div className="px-4 py-3 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-foreground">
            Verification Progress
          </span>
          <span className="text-xs font-semibold text-foreground">
            {auditData.summary.fieldsVerified}/{auditData.summary.fieldsTotal}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-green-400 transition-all"
            style={{
              width: `${
                auditData.summary.fieldsTotal > 0
                  ? (auditData.summary.fieldsVerified /
                      auditData.summary.fieldsTotal) *
                    100
                  : 0
              }%`,
            }}
          />
        </div>
        {auditData.summary.fieldsPending > 0 && (
          <p className="text-[10px] text-amber-600 mt-1">
            {auditData.summary.fieldsPending} item{auditData.summary.fieldsPending !== 1 ? "s" : ""} pending verification
          </p>
        )}
      </div>

      {/* Income section */}
      <div className="border-b border-border">
        <div className="px-4 py-1.5 bg-muted/30">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Part III &middot; Gross Annual Income
          </span>
        </div>
        <div className="px-2 py-1">
          {incomeFields.map(renderFieldRow)}
        </div>
      </div>

      {/* Assets section */}
      <div className="border-b border-border">
        <div className="px-4 py-1.5 bg-muted/30">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Part IV &middot; Income from Assets
          </span>
        </div>
        <div className="px-2 py-1">
          {assetFields.map(renderFieldRow)}
        </div>
      </div>

      {/* Rent section */}
      <div className="border-b border-border">
        <div className="px-4 py-1.5 bg-muted/30">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Part V &middot; Eligibility &amp; Rent
          </span>
        </div>
        <div className="px-2 py-1">
          {rentFields.map(renderFieldRow)}
        </div>
      </div>

      {/* Qualification checks */}
      <div>
        <div className="px-4 py-2 bg-muted/30">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Qualification Checks
          </span>
        </div>
        <div className="px-3 py-2 space-y-1.5">
          {auditData.qualificationChecks.map((check) => (
            <QualificationCheckRow key={check.id} check={check} />
          ))}
        </div>
      </div>
    </div>
  );
};

const QualificationCheckRow = ({ check }: { check: QualificationCheck }) => (
  <div className="flex items-start gap-2 rounded border border-border bg-card px-2.5 py-2">
    <CheckStatusBadge status={check.status} />
    <div className="flex-1 min-w-0">
      <p className="text-xs font-medium text-foreground">{check.label}</p>
      <div className="flex items-center gap-2 mt-0.5">
        <span className="text-[10px] text-muted-foreground">
          {check.currentValue}
        </span>
        <span className="text-[10px] text-muted-foreground">vs</span>
        <span className="text-[10px] text-muted-foreground">
          {check.threshold}
        </span>
      </div>
      <p className="text-[10px] text-muted-foreground mt-0.5">{check.detail}</p>
    </div>
  </div>
);

// Field detail view (shown when a field is selected)
const FieldDetail = ({
  field,
  onOpenEvidence,
  onBack,
  onNext,
  onPrev,
  fieldIndex,
  fieldCount,
  fieldOverride,
  itemOverrides,
  onEditFieldOverride,
  onEditItemOverride,
}: {
  field: AuditField;
  onOpenEvidence: (formId: string) => void;
  onBack: () => void;
  onNext: () => void;
  onPrev: () => void;
  fieldIndex: number;
  fieldCount: number;
  fieldOverride?: FieldOverride;
  itemOverrides?: Map<string, FieldOverride>;
  onEditFieldOverride?: () => void;
  onEditItemOverride?: (itemId: string) => void;
}) => {
  return (
    <div className="flex flex-col h-full">
      {/* Field header */}
      <div className="px-4 py-3 border-b border-border">
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-xs text-primary hover:underline mb-2"
        >
          <ChevronLeft className="h-3 w-3" />
          All Fields
        </button>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
            {field.ticLine}
          </span>
          <h3 className="text-sm font-semibold text-foreground">
            {field.label}
          </h3>
        </div>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-2">
            {fieldOverride ? (
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-primary font-mono">
                  ${fieldOverride.overrideValue.toLocaleString()}
                </span>
                <span className="text-sm text-muted-foreground line-through font-mono">
                  ${field.formValue.toLocaleString()}
                </span>
              </div>
            ) : (
              <span className="text-lg font-bold text-foreground font-mono">
                ${field.formValue.toLocaleString()}
              </span>
            )}
            {onEditFieldOverride && (
              <button
                onClick={onEditFieldOverride}
                className="rounded p-1 text-muted-foreground hover:text-primary hover:bg-primary/10"
                title="Override value"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          {field.hasDiscrepancy && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
              <AlertTriangle className="h-3 w-3" />
              Discrepancy
            </span>
          )}
        </div>
        {fieldOverride && (
          <p className="text-[10px] text-primary mt-1">
            {fieldOverride.note}
          </p>
        )}
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {/* Subtotal check for total fields */}
        {field.id === "total-income" && (
          <div className="rounded-lg border border-border bg-muted/30 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Subtotal Check
            </p>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">
                  Calculated total
                </span>
                <span className="text-[11px] font-medium font-mono">
                  ${field.calculatedValue.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">
                  Form value
                </span>
                <span className="text-[11px] font-medium font-mono">
                  ${field.formValue.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-1">
                <span className="text-[11px] font-medium text-foreground">
                  Status
                </span>
                {field.hasDiscrepancy ? (
                  <span className="text-[11px] font-semibold text-amber-600">
                    Mismatch (-$
                    {Math.abs(
                      field.formValue - field.calculatedValue
                    ).toLocaleString()}
                    )
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-green-600">
                    <Check className="h-3 w-3" strokeWidth={3} />
                    Match
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Prior year comparison */}
        {field.priorYearValue !== undefined && (
          <div className="rounded-lg border border-border bg-muted/30 p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              Prior Year Comparison
            </p>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">
                  Prior cert (2024)
                </span>
                <span className="text-[11px] font-medium font-mono">
                  ${field.priorYearValue.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">
                  Change
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                    (field.priorYearChangeAmount || 0) > 0
                      ? "text-amber-600"
                      : (field.priorYearChangeAmount || 0) < 0
                      ? "text-green-600"
                      : "text-muted-foreground"
                  }`}
                >
                  {(field.priorYearChangeAmount || 0) > 0 ? (
                    <TrendingUp className="h-3 w-3" />
                  ) : (field.priorYearChangeAmount || 0) < 0 ? (
                    <TrendingDown className="h-3 w-3" />
                  ) : (
                    <Minus className="h-3 w-3" />
                  )}
                  {(field.priorYearChangeAmount || 0) >= 0 ? "+" : ""}$
                  {(field.priorYearChangeAmount || 0).toLocaleString()} (
                  {field.priorYearChange || 0}%)
                </span>
              </div>
              {(field.priorYearChange || 0) > 15 && (
                <p className="text-[10px] text-amber-700 bg-amber-500/10 rounded px-2 py-1 mt-1">
                  Flag: &gt;15% increase — requires review
                </p>
              )}
            </div>
          </div>
        )}

        {/* Line items */}
        {field.items.length > 0 && (
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              {field.category === "income"
                ? "Income Sources"
                : field.category === "assets"
                ? "Assets"
                : "Details"}
              {" "}
              ({field.items.length})
            </p>
            <div className="space-y-2">
              {field.items.map((item) => (
                <FieldItemCard
                  key={item.id}
                  item={item}
                  onOpenEvidence={onOpenEvidence}
                  itemOverride={itemOverrides?.get(item.id)}
                  onEditOverride={
                    onEditItemOverride
                      ? () => onEditItemOverride(item.id)
                      : undefined
                  }
                />
              ))}
            </div>
          </div>
        )}

        {/* Empty state for total field */}
        {field.items.length === 0 && field.id !== "total-income" && (
          <p className="text-xs text-muted-foreground text-center py-4">
            No items for this field
          </p>
        )}
      </div>

      {/* Field navigation footer */}
      <div className="flex items-center justify-between border-t border-border px-4 py-2 bg-muted/30">
        <button
          onClick={onPrev}
          disabled={fieldIndex <= 0}
          className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-30 disabled:pointer-events-none"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Prev
        </button>
        <span className="text-[10px] text-muted-foreground">
          Field {fieldIndex + 1} of {fieldCount}
        </span>
        <button
          onClick={onNext}
          disabled={fieldIndex >= fieldCount - 1}
          className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-30 disabled:pointer-events-none"
        >
          Next
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};

// Main panel component
const FieldAuditPanel = ({
  auditData,
  selectedFieldId,
  onSelectField,
  onOpenEvidence,
  onNextField,
  onPrevField,
  fieldIndex,
  fieldCount,
  fieldOverrides,
  itemOverrides,
  onOverrideField,
  onOverrideItem,
  onClearOverride,
  onClearAllOverrides,
  overrideCount = 0,
  onRegenerateForms,
}: FieldAuditPanelProps) => {
  const selectedField = auditData.fields.find(
    (f) => f.id === selectedFieldId
  );

  // Override modal state
  const [overrideModalOpen, setOverrideModalOpen] = useState(false);
  const [overrideTarget, setOverrideTarget] = useState<{
    type: "field" | "item";
    id: string;
    label: string;
    originalValue: number;
    currentOverride?: FieldOverride;
  } | null>(null);

  const handleEditFieldOverride = (field: AuditField) => {
    setOverrideTarget({
      type: "field",
      id: field.id,
      label: `${field.ticLine} — ${field.label}`,
      originalValue: field.formValue,
      currentOverride: fieldOverrides?.get(field.id),
    });
    setOverrideModalOpen(true);
  };

  const handleEditItemOverride = (itemId: string) => {
    for (const field of auditData.fields) {
      const item = field.items.find((i) => i.id === itemId);
      if (item) {
        setOverrideTarget({
          type: "item",
          id: itemId,
          label: `${item.memberName} — ${item.source}`,
          originalValue: item.annualAmount,
          currentOverride: itemOverrides?.get(itemId),
        });
        setOverrideModalOpen(true);
        return;
      }
    }
  };

  const handleApplyOverride = (value: number, note: string) => {
    if (!overrideTarget) return;
    if (overrideTarget.type === "field") {
      onOverrideField?.(overrideTarget.id, value, note);
    } else {
      onOverrideItem?.(overrideTarget.id, value, note);
    }
  };

  const handleClearOverride = () => {
    if (!overrideTarget) return;
    onClearOverride?.(overrideTarget.id);
  };

  const hasOverrides = overrideCount > 0;

  return (
    <div className="flex h-full flex-col relative">
      {/* Panel header */}
      <div className="border-b border-border bg-muted/30 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded bg-primary/10">
            <FileText className="h-3.5 w-3.5 text-primary" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-foreground">
              Field Audit
            </h3>
            <p className="text-[10px] text-muted-foreground">
              TIC calculation breakdown
            </p>
          </div>
        </div>
      </div>

      {/* Content: either summary or field detail */}
      <div className={`flex-1 flex flex-col overflow-hidden ${hasOverrides ? "pb-12" : ""}`}>
        {selectedField ? (
          <FieldDetail
            field={selectedField}
            onOpenEvidence={onOpenEvidence}
            onBack={() => onSelectField(null)}
            onNext={onNextField}
            onPrev={onPrevField}
            fieldIndex={fieldIndex}
            fieldCount={fieldCount}
            fieldOverride={fieldOverrides?.get(selectedField.id)}
            itemOverrides={itemOverrides}
            onEditFieldOverride={
              onOverrideField
                ? () => handleEditFieldOverride(selectedField)
                : undefined
            }
            onEditItemOverride={
              onOverrideItem ? handleEditItemOverride : undefined
            }
          />
        ) : (
          <AuditSummary
            auditData={auditData}
            onSelectField={onSelectField}
            fieldOverrides={fieldOverrides}
          />
        )}
      </div>

      {/* Sticky override footer */}
      {hasOverrides && (
        <div className="absolute bottom-0 left-0 right-0 flex items-center justify-between border-t border-primary/20 bg-primary/5 px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-semibold text-primary">
              {overrideCount} override{overrideCount !== 1 ? "s" : ""}
            </span>
            <button
              onClick={onClearAllOverrides}
              className="flex items-center gap-1 text-[10px] font-medium text-muted-foreground hover:text-destructive"
            >
              <X className="h-3 w-3" />
              Clear All
            </button>
          </div>
          {onRegenerateForms && (
            <button
              onClick={onRegenerateForms}
              className="flex items-center gap-1 rounded bg-primary px-2.5 py-1 text-[10px] font-medium text-primary-foreground hover:bg-primary/90"
            >
              <RefreshCw className="h-3 w-3" />
              Regenerate Forms
            </button>
          )}
        </div>
      )}

      {/* Override modal */}
      {overrideTarget && (
        <OverrideValueModal
          open={overrideModalOpen}
          onOpenChange={setOverrideModalOpen}
          label={overrideTarget.label}
          originalValue={overrideTarget.originalValue}
          currentOverride={overrideTarget.currentOverride}
          onApply={handleApplyOverride}
          onClear={overrideTarget.currentOverride ? handleClearOverride : undefined}
        />
      )}
    </div>
  );
};

export default FieldAuditPanel;
