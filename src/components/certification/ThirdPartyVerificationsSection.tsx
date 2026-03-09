import { useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  FileText,
  ExternalLink,
  Phone,
  Upload,
  Clock,
  Mail,
  Eye,
  ArrowRight,
} from "lucide-react";
import { getVerificationsByApplicant, type Verification, type VerificationStatus } from "@/data/verification-data";

interface ThirdPartyVerificationsSectionProps {
  applicantId: string;
  onViewAllClick?: () => void;
}

const ThirdPartyVerificationsSection = ({ applicantId, onViewAllClick }: ThirdPartyVerificationsSectionProps) => {
  const [expandedCards, setExpandedCards] = useState<string[]>([]);
  
  const verifications = getVerificationsByApplicant(applicantId);

  const toggleCard = (id: string) => {
    setExpandedCards(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const getStatusBadge = (status: VerificationStatus) => {
    switch (status) {
      case "Pending":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-status-waiting/10 px-2 py-0.5 text-xs font-medium text-status-waiting">
            <AlertCircle className="h-3 w-3" />
            Pending
          </span>
        );
      case "Received":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-link/10 px-2 py-0.5 text-xs font-medium text-link">
            <FileText className="h-3 w-3" />
            Received
          </span>
        );
      case "Applied":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-status-new/10 px-2 py-0.5 text-xs font-medium text-status-new">
            <Check className="h-3 w-3" />
            Applied
          </span>
        );
    }
  };

  const getCategoryBadge = (category: Verification["category"]) => {
    const colors = {
      Income: "bg-primary/10 text-primary",
      Assets: "bg-link/10 text-link",
      Identity: "bg-foreground/10 text-foreground",
    };
    return (
      <span className={`rounded px-2 py-0.5 text-xs font-medium ${colors[category]}`}>
        {category}
      </span>
    );
  };

  const pendingCount = verifications.filter(v => v.status === "Pending").length;
  const appliedCount = verifications.filter(v => v.status === "Applied").length;

  if (verifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <ExternalLink className="mb-2 h-8 w-8 text-muted-foreground/50" />
        <p className="text-sm text-muted-foreground">No verification requests for this applicant.</p>
        <button className="mt-3 flex items-center gap-1 rounded border border-primary px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/5">
          <ExternalLink className="h-3 w-3" />
          New Request
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">
            {verifications.length} verification{verifications.length !== 1 ? "s" : ""}
          </span>
          {pendingCount > 0 && (
            <span className="rounded-full bg-status-waiting/10 px-2 py-0.5 text-xs font-medium text-status-waiting">
              {pendingCount} pending
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onViewAllClick}
            className="flex items-center gap-1 text-xs font-medium text-link hover:underline"
          >
            View All Verifications
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Verification Cards */}
      <div className="space-y-3">
        {verifications.map((verification) => {
          const isExpanded = expandedCards.includes(verification.id);
          const hasEmailThread = verification.emailThread && verification.emailThread.length > 0;
          const hasPhoneCall = verification.phoneCall;

          return (
            <div 
              key={verification.id} 
              className={`rounded border bg-card ${
                verification.status === "Pending" 
                  ? "border-status-waiting/30" 
                  : "border-border"
              }`}
            >
              {/* Card Header */}
              <div className="flex items-start justify-between p-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    {getCategoryBadge(verification.category)}
                    <span className="text-sm font-semibold text-foreground">
                      {verification.title}
                    </span>
                    {getStatusBadge(verification.status)}
                  </div>
                  <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{verification.type}</span>
                    <span>•</span>
                    <span>{verification.source}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {verification.status === "Pending" && (
                    <button className="flex items-center gap-1 rounded bg-primary px-2 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/90">
                      <Upload className="h-3 w-3" />
                      Upload
                    </button>
                  )}
                  {(hasEmailThread || hasPhoneCall || verification.document) && (
                    <button 
                      onClick={() => toggleCard(verification.id)}
                      className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-3 w-3" />
                      ) : (
                        <ChevronDown className="h-3 w-3" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Pending State */}
              {verification.status === "Pending" && (
                <div className="border-t border-dashed border-status-waiting/30 bg-status-waiting/5 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-status-waiting" />
                    <span className="text-xs text-status-waiting">
                      Awaiting response • Deadline: {verification.deadline}
                    </span>
                  </div>
                </div>
              )}

              {/* Expanded Content */}
              {isExpanded && (
                <div className="border-t border-border bg-muted/20 p-3">
                  {/* Condensed Email Thread */}
                  {hasEmailThread && (
                    <div className="mb-3">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Mail className="h-3.5 w-3.5" />
                        <span>{verification.emailThread!.length} email(s)</span>
                        <span className="text-xs">
                          Last: {verification.emailThread![verification.emailThread!.length - 1].date}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Phone Call */}
                  {hasPhoneCall && (
                    <div className="mb-3">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Phone className="h-3.5 w-3.5" />
                        <span>Call on {verification.phoneCall!.date}</span>
                        <span>({verification.phoneCall!.duration})</span>
                      </div>
                    </div>
                  )}

                  {/* Document */}
                  {verification.document && (
                    <div className="flex items-center justify-between rounded border border-border bg-card px-3 py-2">
                      <div className="flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-xs font-medium text-link">{verification.document}</span>
                      </div>
                      <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                        <Eye className="h-3 w-3" />
                        View
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span>{appliedCount} applied</span>
        <span>•</span>
        <span>{pendingCount} pending</span>
      </div>
    </div>
  );
};

export default ThirdPartyVerificationsSection;
