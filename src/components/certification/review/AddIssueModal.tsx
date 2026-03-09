// AddIssueModal Component
// Modal dialog for adding new issues

import { useState, useEffect } from "react";
import { MapPin } from "lucide-react";
import { PDFLocation } from "@/types/review";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface AddIssueModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (text: string) => void;
  location?: PDFLocation | null;
}

const AddIssueModal = ({ open, onOpenChange, onSubmit, location }: AddIssueModalProps) => {
  const [text, setText] = useState("");

  // Reset state when modal opens/closes
  useEffect(() => {
    if (!open) {
      setText("");
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    onSubmit(text.trim());
    setText("");
    onOpenChange(false);
  };

  const handleClose = () => {
    setText("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add Issue</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Location indicator */}
          {location && (
            <div className="flex items-center gap-2 rounded-lg bg-amber-500/10 border border-amber-500/30 px-3 py-2">
              <MapPin className="h-4 w-4 text-amber-600" />
              <span className="text-xs text-amber-700">
                Marked region on {location.documentName}, page {location.pageNumber}
              </span>
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-foreground">
              Issue Description
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={3}
              placeholder="Describe the issue that needs to be resolved..."
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              autoFocus
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleClose}
              className="rounded border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!text.trim()}
              className="rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Add Issue
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddIssueModal;
