import { useState } from "react";
import { AlertTriangle, Check, ChevronDown, ChevronUp } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { garciaHouseholdData } from "@/data/forms/form-types";
import { FieldAuditData } from "@/data/field-audit-data";

interface ReviewQueueApprovalModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  auditData: FieldAuditData;
  certId: string;
  householdName: string;
}

const scorecardCriteria = [
  {
    category: "Income",
    check: "Income Requirement (60% AMI)",
    result: "Risk" as const,
    explanation: "Maria's part-time employment ($9,600/yr) needs VOE verification",
  },
  {
    category: "Assets",
    check: "Asset Verification",
    result: "Pass" as const,
    explanation: "$3,500 total - under $50,000 threshold (HOTMA)",
  },
  {
    category: "Anomaly Detection",
    check: "Anomaly Detection Checks",
    result: "Risk" as const,
    explanation: "Riccardo: missing pay stubs (Dec 15, Dec 31), incomplete bank statement",
  },
  {
    category: "Questionnaire",
    check: "Self-Attestation Review",
    result: "Risk" as const,
    explanation: "Maria reported part-time job at Target ($800/mo) - VOE pending",
  },
  {
    category: "Rent",
    check: "Rent Adjustment Required",
    result: "Risk" as const,
    explanation: "2025 utility allowance increased ($155 → $175). Current rent $850 exceeds maximum $830. Reduction required.",
  },
];

const ReviewQueueApprovalModal = ({
  open,
  onOpenChange,
  auditData,
  certId,
  householdName,
}: ReviewQueueApprovalModalProps) => {
  const [notes, setNotes] = useState("");
  const [expandedCriteria, setExpandedCriteria] = useState<string[]>([]);

  const rentChangeRequired = garciaHouseholdData.rentChangeRequired ?? false;
  const [acknowledgeRentChange, setAcknowledgeRentChange] = useState(rentChangeRequired);

  const hasRiskItems = scorecardCriteria.some((c) => c.result === "Risk");
  const failedCriteria = scorecardCriteria.filter((c) => c.result === "Risk");

  const toggleCriteria = (category: string) => {
    setExpandedCriteria((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const handleApprove = () => {
    console.log("Approving certification from review queue:", {
      certId,
      householdName,
      notes,
      rentAdjustment: {
        required: rentChangeRequired,
        acknowledged: acknowledgeRentChange,
        priorRent: garciaHouseholdData.tenantRent,
        newRent: garciaHouseholdData.maxTenantRent,
        change: garciaHouseholdData.projectedRentChange,
        effectiveDate: garciaHouseholdData.effectiveDate,
      },
    });
    onOpenChange(false);
  };

  // Reset state when modal opens
  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setNotes("");
      setExpandedCriteria([]);
      setAcknowledgeRentChange(rentChangeRequired);
    }
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Approve Certification</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Designation & Criteria */}
          {hasRiskItems && (
            <div className="flex items-start gap-3 rounded border border-status-waiting/30 bg-status-waiting/10 px-4 py-3">
              <AlertTriangle className="h-5 w-5 flex-shrink-0 text-status-waiting" />
              <p className="text-sm text-status-waiting">
                This applicant does not meet criteria for all designations. You may still override and approve if appropriate.
              </p>
            </div>
          )}

          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Select Designation
            </h3>

            <div className="rounded-lg border-2 border-primary-dark bg-card p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-dark">
                    <Check className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Affordable Program</p>
                    <p className="text-base font-semibold text-foreground">Section 8 PBRA</p>
                  </div>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  hasRiskItems
                    ? "bg-status-waiting/10 text-status-waiting border border-status-waiting/30"
                    : "bg-status-new/10 text-status-new border border-status-new/30"
                }`}>
                  {hasRiskItems ? "Risk" : "Pass"}
                </span>
              </div>

              {/* HAP Contract */}
              <div className="mt-4">
                <p className="text-xs text-muted-foreground mb-2">HAP Contract:</p>
                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-2 rounded-lg border-2 border-primary-dark bg-primary-dark/5 px-4 py-2">
                    <span className="text-sm font-medium text-foreground">OH-0042-0001-7</span>
                    <div className="h-2 w-2 rounded-full bg-primary-dark" />
                  </button>
                </div>
              </div>

              {/* Failed Criteria */}
              {failedCriteria.length > 0 && (
                <div className="mt-4 border-t border-border pt-4">
                  <button
                    onClick={() => toggleCriteria("failed")}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <span className="text-sm font-medium text-status-waiting">
                      {failedCriteria.length} failed criterion{failedCriteria.length > 1 ? "s" : ""}
                    </span>
                    {expandedCriteria.includes("failed") ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </button>

                  {expandedCriteria.includes("failed") && (
                    <div className="mt-3 space-y-2">
                      {failedCriteria.map((criteria, idx) => (
                        <div
                          key={idx}
                          className="rounded border border-border bg-muted/30 p-3"
                        >
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-status-waiting" />
                            <span className="text-sm font-medium text-foreground">
                              {criteria.check}
                            </span>
                          </div>
                          <p className="mt-1 pl-4 text-xs text-muted-foreground">
                            {criteria.explanation}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Income Summary */}
              <div className="mt-4 rounded border border-border bg-muted/20 p-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Household Income:</span>
                  <span className="font-medium text-foreground">
                    ${auditData.summary.totalCalculatedIncome.toLocaleString()}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Income Limit (Very Low Income):</span>
                  <span className="font-medium text-foreground">$72,900</span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  {auditData.summary.totalCalculatedIncome <= 72900 ? (
                    <>
                      <div className="h-2 w-2 rounded-full bg-status-new" />
                      <span className="text-xs text-status-new">
                        Under limit by ${(72900 - auditData.summary.totalCalculatedIncome).toLocaleString()}
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="h-2 w-2 rounded-full bg-destructive" />
                      <span className="text-xs text-destructive">
                        Over limit by ${(auditData.summary.totalCalculatedIncome - 72900).toLocaleString()}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Section C — Rent Adjustment */}
              {rentChangeRequired && (
                <div className="mt-4 rounded-lg border border-primary/20 bg-primary-light p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="h-4 w-4 text-primary-dark" />
                    <span className="text-sm font-semibold text-primary-dark">
                      Rent Adjustment Required
                    </span>
                  </div>

                  <div className="space-y-1.5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Maximum Gross Rent (Contract Rent + UA):</span>
                      <span className="font-medium text-foreground">
                        ${garciaHouseholdData.maxGrossRent?.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">2025 Utility Allowance:</span>
                      <span className="font-medium text-foreground">
                        ${garciaHouseholdData.newUtilityAllowance?.toLocaleString()}{" "}
                        <span className="text-primary">
                          (+${(garciaHouseholdData.newUtilityAllowance ?? 0) - (garciaHouseholdData.priorUtilityAllowance ?? 0)})
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Maximum Tenant Rent:</span>
                      <span className="font-medium text-foreground">
                        ${garciaHouseholdData.maxTenantRent?.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="my-3 border-t border-primary/20" />

                  <div className="space-y-1.5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Current tenant rent:</span>
                      <span className="font-medium text-foreground">
                        ${garciaHouseholdData.tenantRent.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Required adjustment:</span>
                      <span className="font-medium text-destructive">
                        −${Math.abs(garciaHouseholdData.projectedRentChange ?? 0)} / month
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">New tenant rent:</span>
                      <span className="font-medium text-foreground">
                        ${garciaHouseholdData.maxTenantRent?.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Effective:</span>
                      <span className="font-medium text-foreground">
                        {garciaHouseholdData.effectiveDate}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 border-t border-primary/20 pt-3">
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={acknowledgeRentChange}
                        onChange={(e) => setAcknowledgeRentChange(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-border text-primary-dark focus:ring-primary-dark accent-primary-dark"
                      />
                      <div>
                        <span className="text-sm font-medium text-foreground">
                          Apply rent adjustment
                        </span>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Required per HUD 4350.3 §7-7 — adjusting TTP due to updated utility allowance.
                        </p>
                      </div>
                    </label>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section D — Notes */}
          <div>
            <label className="text-sm font-medium text-foreground">
              Note (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Add any additional notes about this approval (optional)..."
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            />
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => handleOpenChange(false)}
              className="rounded border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              onClick={handleApprove}
              className="rounded bg-primary-dark px-4 py-2 text-sm font-medium text-primary-dark-foreground transition-colors hover:bg-primary-dark/90"
            >
              Approve
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReviewQueueApprovalModal;
