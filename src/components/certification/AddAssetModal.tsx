import { useState } from "react";
import { X, CreditCard, Upload } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AddAssetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  applicantName: string;
  applicantId: string;
}

const assetTypes = [
  { value: "checking", label: "Checking Account" },
  { value: "savings", label: "Savings Account" },
  { value: "money-market", label: "Money Market Account" },
  { value: "cd", label: "Certificate of Deposit (CD)" },
  { value: "stocks", label: "Stocks / Bonds" },
  { value: "mutual-funds", label: "Mutual Funds" },
  { value: "retirement", label: "Retirement Account (401k, IRA)" },
  { value: "real-estate", label: "Real Estate" },
  { value: "vehicle", label: "Vehicle" },
  { value: "life-insurance", label: "Life Insurance (Cash Value)" },
  { value: "trust", label: "Trust Account" },
  { value: "other", label: "Other Asset" },
];

const AddAssetModal = ({
  open,
  onOpenChange,
  applicantName,
  applicantId,
}: AddAssetModalProps) => {
  const [assetType, setAssetType] = useState("");
  const [institution, setInstitution] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [currentValue, setCurrentValue] = useState("");
  const [annualIncome, setAnnualIncome] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would save the asset data
    console.log("Adding asset:", {
      applicantId,
      assetType,
      institution,
      accountNumber,
      currentValue: parseFloat(currentValue),
      annualIncome: parseFloat(annualIncome) || 0,
      notes,
    });
    onOpenChange(false);
    // Reset form
    setAssetType("");
    setInstitution("");
    setAccountNumber("");
    setCurrentValue("");
    setAnnualIncome("");
    setNotes("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            Add Asset Manually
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

          {/* Asset Type */}
          <div>
            <label className="text-sm font-medium text-foreground">
              Asset Type <span className="text-destructive">*</span>
            </label>
            <select
              value={assetType}
              onChange={(e) => setAssetType(e.target.value)}
              required
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Select asset type...</option>
              {assetTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* Institution */}
          <div>
            <label className="text-sm font-medium text-foreground">
              Institution / Holder <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              required
              placeholder="e.g., First National Bank, Fidelity"
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Account Number */}
          <div>
            <label className="text-sm font-medium text-foreground">
              Account Number (last 4 digits)
            </label>
            <input
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              maxLength={4}
              placeholder="e.g., 1234"
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Current Value */}
          <div>
            <label className="text-sm font-medium text-foreground">
              Current Value <span className="text-destructive">*</span>
            </label>
            <div className="relative mt-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                $
              </span>
              <input
                type="number"
                value={currentValue}
                onChange={(e) => setCurrentValue(e.target.value)}
                required
                min="0"
                step="0.01"
                placeholder="0.00"
                className="w-full rounded border border-border bg-background pl-7 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* Annual Income from Asset */}
          <div>
            <label className="text-sm font-medium text-foreground">
              Annual Income from Asset
            </label>
            <div className="relative mt-1">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                $
              </span>
              <input
                type="number"
                value={annualIncome}
                onChange={(e) => setAnnualIncome(e.target.value)}
                min="0"
                step="0.01"
                placeholder="0.00"
                className="w-full rounded border border-border bg-background pl-7 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Interest, dividends, or other income generated by this asset
            </p>
          </div>

          {/* HOTMA Note */}
          {currentValue && parseFloat(currentValue) < 50000 && (
            <div className="rounded border border-status-new/30 bg-status-new/10 px-3 py-2">
              <p className="text-xs text-status-new">
                Under HOTMA regulations, assets below $50,000 do not require additional documentation.
              </p>
            </div>
          )}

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
              Add Asset
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddAssetModal;
