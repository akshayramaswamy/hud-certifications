import { useState } from "react";
import { X, DollarSign, Upload } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AddIncomeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  applicantName: string;
  applicantId: string;
}

const incomeTypes = [
  { value: "employment", label: "Employment / Wages" },
  { value: "social-security", label: "Social Security" },
  { value: "child-support", label: "Child Support" },
  { value: "cash-gifts", label: "Regular Cash Gifts" },
  { value: "pension", label: "Pension / Retirement" },
  { value: "unemployment", label: "Unemployment Benefits" },
  { value: "disability", label: "Disability Income" },
  { value: "alimony", label: "Alimony / Spousal Support" },
  { value: "self-employment", label: "Self-Employment" },
  { value: "other", label: "Other Income" },
];

const payFrequencies = [
  { value: "weekly", label: "Weekly" },
  { value: "bi-weekly", label: "Bi-Weekly" },
  { value: "semi-monthly", label: "Semi-Monthly" },
  { value: "monthly", label: "Monthly" },
  { value: "annually", label: "Annually" },
];

const AddIncomeModal = ({
  open,
  onOpenChange,
  applicantName,
  applicantId,
}: AddIncomeModalProps) => {
  const [incomeType, setIncomeType] = useState("");
  const [source, setSource] = useState("");
  const [amount, setAmount] = useState("");
  const [frequency, setFrequency] = useState("monthly");
  const [startDate, setStartDate] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would save the income data
    console.log("Adding income:", {
      applicantId,
      incomeType,
      source,
      amount: parseFloat(amount),
      frequency,
      startDate,
      notes,
    });
    onOpenChange(false);
    // Reset form
    setIncomeType("");
    setSource("");
    setAmount("");
    setFrequency("monthly");
    setStartDate("");
    setNotes("");
  };

  const calculateAnnualAmount = () => {
    const amountNum = parseFloat(amount) || 0;
    switch (frequency) {
      case "weekly":
        return amountNum * 52;
      case "bi-weekly":
        return amountNum * 26;
      case "semi-monthly":
        return amountNum * 24;
      case "monthly":
        return amountNum * 12;
      case "annually":
        return amountNum;
      default:
        return amountNum * 12;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-primary" />
            Create Income Manually
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Applicant */}
          <div>
            <label className="text-sm font-medium text-foreground">
              Applicant
            </label>
            <div className="mt-1 rounded border border-border bg-muted/30 px-3 py-2 text-sm text-foreground">
              {applicantName}
            </div>
          </div>

          {/* Income Type */}
          <div>
            <label className="text-sm font-medium text-foreground">
              Income Type <span className="text-destructive">*</span>
            </label>
            <select
              value={incomeType}
              onChange={(e) => setIncomeType(e.target.value)}
              required
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Select income type...</option>
              {incomeTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Source */}
          <div>
            <label className="text-sm font-medium text-foreground">
              Source / Employer <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              required
              placeholder="e.g., City of Philadelphia, Social Security Administration"
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Amount and Frequency */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium text-foreground">
                Amount <span className="text-destructive">*</span>
              </label>
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  $
                </span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  className="w-full rounded border border-border bg-background pl-7 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">
                Frequency
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                {payFrequencies.map((freq) => (
                  <option key={freq.value} value={freq.value}>
                    {freq.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Annual Amount Preview */}
          {amount && (
            <div className="rounded border border-border bg-muted/30 px-3 py-2">
              <p className="text-xs text-muted-foreground">
                Calculated Annual Amount
              </p>
              <p className="text-lg font-semibold text-foreground">
                ${calculateAnnualAmount().toLocaleString()}/year
              </p>
            </div>
          )}

          {/* Start Date */}
          <div>
            <label className="text-sm font-medium text-foreground">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="text-sm font-medium text-foreground">
              Notes (optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Add any additional notes..."
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Add Income
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddIncomeModal;
