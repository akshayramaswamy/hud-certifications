import { useState, useEffect } from "react";
import { X, ChevronDown, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Applicant {
  id: string;
  name: string;
}

interface ExistingEvidence {
  id: string;
  type: string;
  amount: string;
  selected: boolean;
}

interface EvidenceType {
  id: string;
  label: string;
  selected: boolean;
}

export interface RequestInfoPrefillData {
  applicantId?: string;
  existingEvidenceSelections?: string[];  // e.g., ["paystub", "bank-statement"]
  description?: string;
}

interface RequestInfoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  applicants: Applicant[];
  buildingName: string;
  prefillData?: RequestInfoPrefillData;
}

const RequestInfoModal = ({
  open,
  onOpenChange,
  applicants,
  buildingName,
  prefillData,
}: RequestInfoModalProps) => {
  const defaultDescription = `You are almost there! To complete your recertification at ${buildingName}, we need additional documentation to verify your income.`;

  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(
    applicants[0] || null
  );
  const [requestType, setRequestType] = useState("Income Evidence");
  const [existingEvidence, setExistingEvidence] = useState<ExistingEvidence[]>([
    { id: "paystub", type: "Paystub", amount: "$3,279/mo", selected: true },
    { id: "bank-statement", type: "Bank Statement", amount: "$356/mo", selected: false },
  ]);
  const [newEvidenceTypes, setNewEvidenceTypes] = useState<EvidenceType[]>([
    { id: "bank-link", label: "Bank Link", selected: false },
    { id: "employment-letter", label: "Employment Letter", selected: false },
    { id: "tax-return", label: "Tax Return", selected: false },
    { id: "employment-link", label: "Employment Link", selected: false },
    { id: "w2-form", label: "W-2 Form", selected: false },
    { id: "social-security", label: "Social Security Statement", selected: false },
    { id: "veteran-statement", label: "Veteran Statement", selected: false },
    { id: "i20-form", label: "I-20 Form", selected: false },
    { id: "welfare", label: "Welfare", selected: false },
    { id: "disability", label: "Disability", selected: false },
    { id: "child-support", label: "Child Support", selected: false },
    { id: "other", label: "Other", selected: false },
  ]);
  const [description, setDescription] = useState(defaultDescription);

  // Apply prefill data when modal opens
  useEffect(() => {
    if (open && prefillData) {
      // Set selected applicant if provided
      if (prefillData.applicantId) {
        const applicant = applicants.find(a => a.id === prefillData.applicantId);
        if (applicant) {
          setSelectedApplicant(applicant);
        }
      }

      // Update existing evidence selections
      if (prefillData.existingEvidenceSelections) {
        setExistingEvidence(prev =>
          prev.map(e => ({
            ...e,
            selected: prefillData.existingEvidenceSelections!.includes(e.id),
          }))
        );
      }

      // Set description if provided
      if (prefillData.description) {
        setDescription(prefillData.description);
      }
    }
  }, [open, prefillData, applicants]);

  // Reset to defaults when modal closes
  useEffect(() => {
    if (!open) {
      // Only reset if there was prefill data to avoid unnecessary resets
      setSelectedApplicant(applicants[0] || null);
      setExistingEvidence([
        { id: "paystub", type: "Paystub", amount: "$3,279/mo", selected: true },
        { id: "bank-statement", type: "Bank Statement", amount: "$356/mo", selected: false },
      ]);
      setDescription(defaultDescription);
    }
  }, [open, applicants, defaultDescription]);

  const toggleExistingEvidence = (id: string) => {
    setExistingEvidence(
      existingEvidence.map((e) =>
        e.id === id ? { ...e, selected: !e.selected } : e
      )
    );
  };

  const toggleNewEvidenceType = (id: string) => {
    setNewEvidenceTypes(
      newEvidenceTypes.map((e) =>
        e.id === id ? { ...e, selected: !e.selected } : e
      )
    );
  };

  const handleSendRequest = () => {
    console.log("Sending request:", {
      applicant: selectedApplicant,
      requestType,
      existingEvidence: existingEvidence.filter((e) => e.selected),
      newEvidenceTypes: newEvidenceTypes.filter((e) => e.selected),
      description,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-foreground">
            Request Additional Information
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Create New Request Header */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              Create New Request
            </h3>

            <div className="grid grid-cols-2 gap-3">
              {/* Applicant Dropdown */}
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">
                  Applicant *
                </label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex w-full items-center justify-between rounded border border-border bg-background px-3 py-2 text-sm font-medium text-foreground hover:bg-muted">
                      <span>{selectedApplicant?.name || "Select applicant"}</span>
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-[240px]">
                    {applicants.map((applicant) => (
                      <DropdownMenuItem
                        key={applicant.id}
                        onClick={() => setSelectedApplicant(applicant)}
                      >
                        {applicant.name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Request Type Dropdown */}
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">
                  Request Type *
                </label>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex w-full items-center justify-between rounded border border-border bg-background px-3 py-2 text-sm font-medium text-foreground hover:bg-muted">
                      <span>{requestType}</span>
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-[240px]">
                    <DropdownMenuItem onClick={() => setRequestType("Income Evidence")}>
                      Income Evidence
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setRequestType("Asset Evidence")}>
                      Asset Evidence
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setRequestType("Identity Verification")}>
                      Identity Verification
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setRequestType("Other")}>
                      Other
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>

          {/* Expand on Existing Evidence */}
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Expand on Existing Evidence
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                By selecting evidence types here, the applicant will be asked to
                provide more evidence for the selected types.
              </p>
            </div>

            <div className="space-y-2">
              {existingEvidence.map((evidence) => (
                <label
                  key={evidence.id}
                  className="flex items-center justify-between rounded border border-border bg-background px-3 py-2.5 cursor-pointer hover:bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-4 w-4 items-center justify-center rounded border ${
                        evidence.selected
                          ? "border-primary bg-primary"
                          : "border-border"
                      }`}
                      onClick={() => toggleExistingEvidence(evidence.id)}
                    >
                      {evidence.selected && (
                        <Check className="h-3 w-3 text-primary-foreground" />
                      )}
                    </div>
                    <span className="text-sm font-medium text-foreground">
                      {evidence.type}
                    </span>
                    <Check className="h-4 w-4 text-status-new" />
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {evidence.amount}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Ask Applicant for New Evidence Type */}
          <div className="space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Ask Applicant for New Evidence Type
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                By selecting evidence types here, the applicant will be asked to
                provide new evidence.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {newEvidenceTypes.map((evidenceType) => (
                <label
                  key={evidenceType.id}
                  className="flex items-center gap-3 rounded border border-border bg-background px-3 py-2 cursor-pointer hover:bg-muted/50"
                >
                  <div
                    className={`flex h-4 w-4 items-center justify-center rounded border ${
                      evidenceType.selected
                        ? "border-primary bg-primary"
                        : "border-border"
                    }`}
                    onClick={() => toggleNewEvidenceType(evidenceType.id)}
                  >
                    {evidenceType.selected && (
                      <Check className="h-3 w-3 text-primary-foreground" />
                    )}
                  </div>
                  <span className="text-sm text-foreground">
                    {evidenceType.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Request Description */}
          <div className="space-y-2">
            <label className="text-xs text-muted-foreground">
              Request Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              rows={4}
            />
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <button
            onClick={() => onOpenChange(false)}
            className="rounded border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            Cancel
          </button>
          <button
            onClick={handleSendRequest}
            className="rounded bg-primary-dark px-4 py-2 text-sm font-medium text-primary-dark-foreground hover:bg-primary-dark/90"
          >
            Send Request
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default RequestInfoModal;
