import { useState, useCallback, useRef } from "react";
import { CertificationType } from "@/types/certification";
import { addCertification, getNextCertificationId, updateCertification } from "@/data/certifications";
import { registerPaperCert } from "@/data/field-audit-data";

export type UploadMode = "existing" | "new";
export type UploadPhase = "idle" | "processing" | "complete";

export interface ProcessingStep {
  label: string;
  status: "pending" | "active" | "complete";
}

export interface PaperCertMetadata {
  building: string;
  unit: string;
  tenantName: string;
  certificationType: CertificationType;
  effectiveDate: string;
}

const INITIAL_STEPS: ProcessingStep[] = [
  { label: "Uploading document", status: "pending" },
  { label: "Extracting form fields", status: "pending" },
  { label: "Verifying income sources", status: "pending" },
  { label: "Running compliance checks", status: "pending" },
  { label: "Generating draft forms", status: "pending" },
];

export function usePaperCertUpload(mode: UploadMode, existingCertId?: string) {
  const [file, setFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState<PaperCertMetadata>({
    building: "",
    unit: "",
    tenantName: "",
    certificationType: "Annual Recertification",
    effectiveDate: "",
  });
  const [phase, setPhase] = useState<UploadPhase>("idle");
  const [processingSteps, setProcessingSteps] = useState<ProcessingStep[]>(INITIAL_STEPS);
  const [progress, setProgress] = useState(0);
  const [newCertificationId, setNewCertificationId] = useState<string | null>(null);
  const intervalRef = useRef<number | null>(null);

  const updateMetadata = useCallback((updates: Partial<PaperCertMetadata>) => {
    setMetadata((prev) => ({ ...prev, ...updates }));
  }, []);

  const removeFile = useCallback(() => {
    setFile(null);
  }, []);

  const startProcessing = useCallback(() => {
    setPhase("processing");
    setProgress(0);
    setProcessingSteps(INITIAL_STEPS.map((s, i) => ({
      ...s,
      status: i === 0 ? "active" : "pending",
    })));

    let certId: string;

    if (mode === "new") {
      certId = getNextCertificationId();
      addCertification({
        id: certId,
        building: metadata.building || "Riverside Commons",
        unit: metadata.unit || "215",
        tenants: [{ name: metadata.tenantName || "New Tenant", isPrimary: true }],
        programs: ["Section 8 PBRA"],
        ami: "60%",
        certificationType: metadata.certificationType,
        effectiveDate: metadata.effectiveDate || "Mar 01, 2025",
        certificationDueDate: "Feb 15, 2025",
        status: "Submitted",
        notices: [],
        progress: 100,
        lastApplicantTouch: "–",
        lastAgentTouch: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: undefined,
        }) + ", " + new Date().toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        }),
      });
    } else {
      certId = existingCertId || "489";
      updateCertification(certId, { status: "Submitted", progress: 100 });
    }

    registerPaperCert(certId);
    setNewCertificationId(certId);

    let currentStep = 0;
    intervalRef.current = window.setInterval(() => {
      currentStep++;
      const progressValue = Math.min((currentStep / INITIAL_STEPS.length) * 100, 100);
      setProgress(progressValue);

      if (currentStep >= INITIAL_STEPS.length) {
        // All steps complete
        setProcessingSteps((prev) =>
          prev.map((s) => ({ ...s, status: "complete" as const }))
        );
        setPhase("complete");
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      } else {
        setProcessingSteps((prev) =>
          prev.map((s, i) => ({
            ...s,
            status: i < currentStep ? "complete" : i === currentStep ? "active" : "pending",
          }))
        );
      }
    }, 800);
  }, [mode, metadata, existingCertId]);

  const reset = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setFile(null);
    setMetadata({
      building: "",
      unit: "",
      tenantName: "",
      certificationType: "Annual Recertification",
      effectiveDate: "",
    });
    setPhase("idle");
    setProcessingSteps(INITIAL_STEPS);
    setProgress(0);
    setNewCertificationId(null);
  }, []);

  return {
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
  };
}
