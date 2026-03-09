// OverrideValueModal Component
// Dialog for compliance reviewers to override a field or item value with commentary

import { useState, useEffect } from "react";
import { FieldOverride } from "@/hooks/useFieldAudit";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

interface OverrideValueModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  label: string;
  originalValue: number;
  currentOverride?: FieldOverride;
  onApply: (value: number, note: string) => void;
  onClear?: () => void;
}

const OverrideValueModal = ({
  open,
  onOpenChange,
  label,
  originalValue,
  currentOverride,
  onApply,
  onClear,
}: OverrideValueModalProps) => {
  const [value, setValue] = useState<string>("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (open) {
      setValue(
        currentOverride
          ? currentOverride.overrideValue.toString()
          : originalValue.toString()
      );
      setNote(currentOverride?.note || "");
    }
  }, [open, originalValue, currentOverride]);

  const handleApply = () => {
    const numValue = parseFloat(value);
    if (isNaN(numValue) || !note.trim()) return;
    onApply(numValue, note.trim());
    onOpenChange(false);
  };

  const handleClear = () => {
    onClear?.();
    onOpenChange(false);
  };

  const isValid = value !== "" && !isNaN(parseFloat(value)) && note.trim().length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-sm">Override Value</DialogTitle>
          <DialogDescription className="text-xs">
            {label}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {/* Original value */}
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Original Value
            </label>
            <div className="mt-1 rounded border border-border bg-muted/50 px-3 py-2 text-sm font-mono text-muted-foreground">
              ${originalValue.toLocaleString()}
            </div>
          </div>

          {/* New value */}
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              New Value
            </label>
            <input
              type="number"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm font-mono focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Enter new value"
            />
          </div>

          {/* Note */}
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Note <span className="text-destructive">*</span>
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-xs focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              placeholder="Explain why this value is being overridden..."
            />
          </div>
        </div>

        <DialogFooter className="flex items-center justify-between sm:justify-between">
          <div>
            {currentOverride && onClear && (
              <button
                onClick={handleClear}
                className="text-xs font-medium text-destructive hover:text-destructive/80"
              >
                Clear Override
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenChange(false)}
              className="rounded border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              onClick={handleApply}
              disabled={!isValid}
              className="rounded bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Apply Override
            </button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default OverrideValueModal;
