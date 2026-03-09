import { useRef } from "react";
import { Upload, X, FileText, CheckCircle2, Loader2, Circle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { usePaperCertUpload, UploadMode, ProcessingStep } from "@/hooks/usePaperCertUpload";
import { CertificationType } from "@/types/certification";

interface UploadPaperCertModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: UploadMode;
  // For "existing" mode
  existingCertId?: string;
  existingCertInfo?: {
    building: string;
    unit: string;
    tenantName: string;
    certificationType: string;
  };
  onComplete?: (certId: string) => void;
}

const certificationTypes: CertificationType[] = [
  "Annual Recertification",
  "Initial Certification",
  "Interim Recertification",
  "Self-Certification",
];

const buildings = [
  "Riverside Commons",
  "Oakwood Terrace",
  "Maple Heights",
  "Cedar Park Apts",
  "Willowbrook Village",
  "Sunrise Gardens",
  "Elmwood Residences",
  "Pine Valley Estates",
  "Brookside Manor",
  "Lakeview Heights",
];

const StepIcon = ({ status }: { status: ProcessingStep["status"] }) => {
  switch (status) {
    case "complete":
      return <CheckCircle2 className="h-4 w-4 text-green-600" />;
    case "active":
      return <Loader2 className="h-4 w-4 text-primary animate-spin" />;
    case "pending":
      return <Circle className="h-4 w-4 text-muted-foreground/40" />;
  }
};

const UploadPaperCertModal = ({
  open,
  onOpenChange,
  mode,
  existingCertId,
  existingCertInfo,
  onComplete,
}: UploadPaperCertModalProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    file,
    setFile,
    removeFile,
    metadata,
    updateMetadata,
    phase,
    processingSteps,
    progress,
    startProcessing,
    reset,
    newCertificationId,
  } = usePaperCertUpload(mode, existingCertId);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      setFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setFile(files[0]);
    }
  };

  const handleClose = (isOpen: boolean) => {
    if (!isOpen) {
      reset();
    }
    onOpenChange(isOpen);
  };

  const handleViewCertification = () => {
    if (newCertificationId && onComplete) {
      onComplete(newCertificationId);
    }
    handleClose(false);
  };

  const isFormValid = mode === "existing"
    ? !!file
    : !!file && !!metadata.building && !!metadata.unit && !!metadata.tenantName;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5 text-primary" />
            {phase === "processing"
              ? "Processing Paper Certification"
              : phase === "complete"
              ? "Paper Certification Processed"
              : "Upload Paper Certification"}
          </DialogTitle>
        </DialogHeader>

        {phase === "idle" && (
          <div className="space-y-4">
            {/* File Upload Zone */}
            <div
              className={`rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
                file
                  ? "border-green-500 bg-green-50"
                  : "border-border hover:border-primary/50"
              }`}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              {file ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                    <FileText className="h-5 w-5 text-green-600" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="text-sm font-medium text-foreground truncate max-w-[200px]">
                      {file.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removeFile();
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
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
                    PDF, JPG, PNG — max 25MB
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

            {/* Metadata fields for "new" mode */}
            {mode === "new" && (
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-foreground">
                    Building <span className="text-destructive">*</span>
                  </label>
                  <select
                    value={metadata.building}
                    onChange={(e) => updateMetadata({ building: e.target.value })}
                    className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="">Select building...</option>
                    {buildings.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">
                    Unit <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="text"
                    value={metadata.unit}
                    onChange={(e) => updateMetadata({ unit: e.target.value })}
                    placeholder="e.g. 215"
                    className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">
                    Tenant <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="text"
                    value={metadata.tenantName}
                    onChange={(e) => updateMetadata({ tenantName: e.target.value })}
                    placeholder="e.g. John Smith"
                    className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Type</label>
                  <select
                    value={metadata.certificationType}
                    onChange={(e) => updateMetadata({ certificationType: e.target.value as CertificationType })}
                    className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {certificationTypes.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">Effective Date</label>
                  <input
                    type="date"
                    value={metadata.effectiveDate}
                    onChange={(e) => updateMetadata({ effectiveDate: e.target.value })}
                    className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
            )}

            {/* Read-only info for "existing" mode */}
            {mode === "existing" && existingCertInfo && (
              <div className="rounded-lg border border-border bg-muted/30 px-4 py-3">
                <p className="text-sm font-medium text-foreground">
                  Cert #{existingCertId} · {existingCertInfo.building} · Unit {existingCertInfo.unit}
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {existingCertInfo.tenantName} · {existingCertInfo.certificationType}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleClose(false)}
                className="rounded border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!isFormValid}
                onClick={startProcessing}
                className="rounded bg-primary-dark px-4 py-2 text-sm font-medium text-primary-dark-foreground hover:bg-primary-dark/90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Upload & Process
              </button>
            </div>
          </div>
        )}

        {phase === "processing" && (
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground text-right">{Math.round(progress)}%</p>
            </div>
            <div className="space-y-2.5">
              {processingSteps.map((step, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <StepIcon status={step.status} />
                  <span className={`text-sm ${
                    step.status === "complete"
                      ? "text-foreground"
                      : step.status === "active"
                      ? "text-foreground font-medium"
                      : "text-muted-foreground"
                  }`}>
                    {step.label}
                    {step.status === "active" && "..."}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {phase === "complete" && (
          <div className="flex flex-col items-center gap-4 py-6">
            <CheckCircle2 className="h-12 w-12 text-green-600" />
            <div className="text-center">
              <p className="text-base font-semibold text-foreground">
                Paper certification processed!
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Certification #{newCertificationId}
              </p>
            </div>
            <button
              type="button"
              onClick={handleViewCertification}
              className="rounded bg-primary-dark px-4 py-2 text-sm font-medium text-primary-dark-foreground hover:bg-primary-dark/90"
            >
              View Certification →
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default UploadPaperCertModal;
