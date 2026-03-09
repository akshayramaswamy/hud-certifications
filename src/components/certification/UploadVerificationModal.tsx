import { useState, useRef } from "react";
import { Upload, X, FileText, CheckCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface UploadVerificationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const applicants = [
  { id: "1", name: "Riccardo Garcia" },
  { id: "2", name: "Maria Garcia" },
];

const verificationTypes = [
  { value: "voe", label: "Verification of Employment (VOE)" },
  { value: "voi", label: "Verification of Income (VOI)" },
  { value: "award-letter", label: "SSA Award Letter" },
  { value: "court-order", label: "Court Order (Child Support / Alimony)" },
  { value: "gift-letter", label: "Notarized Gift Letter" },
  { value: "bank-statement", label: "Bank Statement" },
  { value: "tax-return", label: "Tax Return" },
  { value: "paystub", label: "Pay Stub" },
  { value: "pension-letter", label: "Pension / Retirement Letter" },
  { value: "disability-letter", label: "Disability Benefits Letter" },
  { value: "unemployment-letter", label: "Unemployment Benefits Letter" },
  { value: "id-document", label: "ID Document" },
  { value: "other", label: "Other Verification Document" },
];

const UploadVerificationModal = ({
  open,
  onOpenChange,
}: UploadVerificationModalProps) => {
  const [selectedApplicant, setSelectedApplicant] = useState("");
  const [verificationType, setVerificationType] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [notes, setNotes] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      setSelectedFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setSelectedFile(files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would upload the file
    console.log("Uploading verification:", {
      applicantId: selectedApplicant,
      verificationType,
      file: selectedFile,
      notes,
    });
    onOpenChange(false);
    // Reset form
    setSelectedApplicant("");
    setVerificationType("");
    setSelectedFile(null);
    setNotes("");
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            Upload Verification
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Applicant Selection */}
          <div>
            <label className="text-sm font-medium text-foreground">
              Applicant <span className="text-destructive">*</span>
            </label>
            <select
              value={selectedApplicant}
              onChange={(e) => setSelectedApplicant(e.target.value)}
              required
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Select applicant...</option>
              {applicants.map((applicant) => (
                <option key={applicant.id} value={applicant.id}>
                  {applicant.name}
                </option>
              ))}
            </select>
          </div>

          {/* Verification Type */}
          <div>
            <label className="text-sm font-medium text-foreground">
              Verification Type <span className="text-destructive">*</span>
            </label>
            <select
              value={verificationType}
              onChange={(e) => setVerificationType(e.target.value)}
              required
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Select verification type...</option>
              {verificationTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {/* File Upload */}
          <div>
            <label className="text-sm font-medium text-foreground">
              Upload File <span className="text-destructive">*</span>
            </label>
            <div
              className={`mt-1 rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
                isDragging
                  ? "border-primary bg-primary/5"
                  : selectedFile
                  ? "border-status-new bg-status-new/5"
                  : "border-border hover:border-primary/50"
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              {selectedFile ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-status-new/10">
                    <FileText className="h-5 w-5 text-status-new" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-foreground truncate max-w-[200px]">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {(selectedFile.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removeFile}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <>
                  <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                  <p className="mt-2 text-sm text-muted-foreground">
                    Drag and drop your file here, or{" "}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-primary hover:underline"
                    >
                      browse
                    </button>
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Supports PDF, JPG, PNG (max 10MB)
                  </p>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileSelect}
                accept=".pdf,.jpg,.jpeg,.png"
                className="hidden"
              />
            </div>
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
              placeholder="Add any additional notes about this verification..."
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
              disabled={!selectedApplicant || !verificationType || !selectedFile}
              className="rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Upload Verification
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default UploadVerificationModal;
