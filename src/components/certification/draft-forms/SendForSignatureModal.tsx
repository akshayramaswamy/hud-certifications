// SendForSignatureModal Component
// Modal for sending forms for electronic signature

import { useState } from "react";
import { X, Send, Users, FileText, Check, Mail, AlertTriangle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DraftForm } from "@/data/forms/form-types";

interface SendForSignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  forms: DraftForm[];
}

interface Signer {
  id: string;
  name: string;
  email: string;
  role: string;
}

const signers: Signer[] = [
  {
    id: "1",
    name: "Riccardo Garcia",
    email: "riccardo.garcia@email.com",
    role: "Head of Household",
  },
  {
    id: "2",
    name: "Maria Garcia",
    email: "maria.garcia@email.com",
    role: "Co-Head",
  },
];

const SendForSignatureModal = ({
  isOpen,
  onClose,
  forms,
}: SendForSignatureModalProps) => {
  const [selectedForms, setSelectedForms] = useState<string[]>(
    forms.filter((f) => f.status === "ready").map((f) => f.id)
  );
  const [selectedSigners, setSelectedSigners] = useState<string[]>(
    signers.map((s) => s.id)
  );
  const [message, setMessage] = useState(
    "Please review and sign the attached documents for your annual recertification."
  );
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const readyForms = forms.filter((f) => f.status === "ready");

  const toggleForm = (formId: string) => {
    setSelectedForms((prev) =>
      prev.includes(formId)
        ? prev.filter((id) => id !== formId)
        : [...prev, formId]
    );
  };

  const toggleSigner = (signerId: string) => {
    setSelectedSigners((prev) =>
      prev.includes(signerId)
        ? prev.filter((id) => id !== signerId)
        : [...prev, signerId]
    );
  };

  const handleSend = async () => {
    if (selectedForms.length === 0 || selectedSigners.length === 0) return;

    setIsSending(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsSending(false);
    setIsSent(true);
  };

  const handleClose = () => {
    setIsSent(false);
    onClose();
  };

  if (isSent) {
    return (
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md">
          <div className="flex flex-col items-center py-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-status-new/10">
              <Check className="h-8 w-8 text-status-new" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-foreground">
              Sent for Signature
            </h3>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              {selectedForms.length} documents have been sent to{" "}
              {selectedSigners.length} signer(s) for electronic signature.
            </p>
            <div className="mt-4 rounded-lg bg-muted px-4 py-2">
              <p className="text-xs text-muted-foreground">
                Signers will receive an email with a secure link to review and
                sign the documents.
              </p>
            </div>
            <button
              onClick={handleClose}
              className="mt-6 rounded-lg bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Done
            </button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="h-5 w-5" />
            Send for Signature
          </DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-6">
          {/* Documents Section */}
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <FileText className="h-4 w-4" />
              Documents ({selectedForms.length} selected)
            </div>
            <div className="mt-2 max-h-40 space-y-2 overflow-y-auto rounded-lg border border-border p-2">
              {readyForms.map((form) => (
                <label
                  key={form.id}
                  className="flex cursor-pointer items-center gap-3 rounded px-2 py-1.5 hover:bg-muted"
                >
                  <input
                    type="checkbox"
                    checked={selectedForms.includes(form.id)}
                    onChange={() => toggleForm(form.id)}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate">{form.name}</p>
                    <p className="text-xs text-muted-foreground">{form.applicant}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Signers Section */}
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Users className="h-4 w-4" />
              Signers ({selectedSigners.length} selected)
            </div>
            <div className="mt-2 space-y-2 rounded-lg border border-border p-2">
              {signers.map((signer) => (
                <label
                  key={signer.id}
                  className="flex cursor-pointer items-center gap-3 rounded px-2 py-1.5 hover:bg-muted"
                >
                  <input
                    type="checkbox"
                    checked={selectedSigners.includes(signer.id)}
                    onChange={() => toggleSigner(signer.id)}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <div className="flex-1">
                    <p className="text-sm text-foreground">{signer.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {signer.email} • {signer.role}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Message Section */}
          <div>
            <div className="flex items-center gap-2 text-sm font-medium text-foreground">
              <Mail className="h-4 w-4" />
              Message (optional)
            </div>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Add a message for the signers..."
            />
          </div>

          {/* Warning if forms need signature from specific person */}
          {selectedForms.includes("gift-affidavit") && (
            <div className="flex gap-2 rounded-lg border border-status-waiting/30 bg-status-waiting/5 p-3">
              <AlertTriangle className="h-4 w-4 text-status-waiting shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Gift Affidavit requires notarization
                </p>
                <p className="text-xs text-muted-foreground">
                  The Cash Gift Affidavit requires a notary signature in addition
                  to the electronic signatures.
                </p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={handleClose}
              className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
            >
              Cancel
            </button>
            <button
              onClick={handleSend}
              disabled={
                selectedForms.length === 0 ||
                selectedSigners.length === 0 ||
                isSending
              }
              className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSending ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send for Signature
                </>
              )}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SendForSignatureModal;
