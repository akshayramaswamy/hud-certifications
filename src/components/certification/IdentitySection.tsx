import { Check, Shield, FileText, Eye } from "lucide-react";
import { identityByApplicant } from "@/data/verification-data";

interface IdentitySectionProps {
  applicantId: string;
}

const IdentitySection = ({ applicantId }: IdentitySectionProps) => {
  const identity = identityByApplicant[applicantId];

  if (!identity) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <Shield className="mb-2 h-8 w-8 text-muted-foreground/50" />
        <p className="text-sm text-muted-foreground">No identity information available.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Status Banner */}
      <div className={`flex items-center gap-2 rounded border px-4 py-3 ${
        identity.status === "Verified" 
          ? "border-status-new/30 bg-status-new/10" 
          : "border-status-waiting/30 bg-status-waiting/10"
      }`}>
        {identity.status === "Verified" ? (
          <Check className="h-4 w-4 text-status-new" />
        ) : (
          <Shield className="h-4 w-4 text-status-waiting" />
        )}
        <span className={`text-sm font-medium ${
          identity.status === "Verified" ? "text-status-new" : "text-status-waiting"
        }`}>
          Identity {identity.status}
        </span>
        <span className="text-sm text-muted-foreground">
          via {identity.method} • {identity.date}
        </span>
      </div>

      {/* ID Document Card */}
      <div className="rounded border border-border bg-card p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded bg-primary/10">
              <Shield className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{identity.idType}</p>
              <p className="text-xs text-muted-foreground">ID Number: {identity.idNumber}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Expires: {identity.expirationDate}</span>
            <span className="rounded-full bg-status-new/10 px-2.5 py-0.5 text-xs font-medium text-status-new">
              Verified
            </span>
          </div>
        </div>

        {/* Document Link */}
        <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <button className="text-sm font-medium text-link hover:underline">
            {identity.document}
          </button>
          <button className="ml-auto flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
            <Eye className="h-3 w-3" />
            View
          </button>
        </div>
      </div>

      {/* Verified Fields */}
      <div className="rounded border border-border bg-card">
        <div className="border-b border-border px-4 py-3">
          <h4 className="text-sm font-semibold text-foreground">Verified Information</h4>
        </div>
        <div className="grid grid-cols-2 gap-3 p-4">
          {identity.fields.map((field, idx) => (
            <div 
              key={idx} 
              className="flex items-center justify-between rounded border border-border bg-background px-3 py-3"
            >
              <div>
                <p className="text-xs text-muted-foreground">{field.label}</p>
                <p className="mt-0.5 text-sm font-medium text-foreground">{field.value}</p>
              </div>
              {field.status === "verified" && (
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-status-new">
                  <Check className="h-3 w-3 text-white" strokeWidth={3} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default IdentitySection;
