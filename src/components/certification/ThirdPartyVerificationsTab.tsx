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
  Filter,
  Plus,
  Mail,
  Clock,
  Eye,
  ArrowRight,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { allVerifications, type Verification, type VerificationStatus } from "@/data/verification-data";
import UploadVerificationModal from "./UploadVerificationModal";

const ThirdPartyVerificationsTab = () => {
  const [filter, setFilter] = useState<"all" | VerificationStatus>("all");
  const [applicantFilter, setApplicantFilter] = useState<string>("all");
  const [expandedCards, setExpandedCards] = useState<string[]>([]);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const filteredVerifications = allVerifications.filter((v) => {
    const statusMatch = filter === "all" || v.status === filter;
    const applicantMatch = applicantFilter === "all" || v.applicant === applicantFilter;
    return statusMatch && applicantMatch;
  });

  const uniqueApplicants = [...new Set(allVerifications.map((v) => v.applicant))];

  const toggleCard = (id: string) => {
    setExpandedCards(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const getStatusBadge = (status: VerificationStatus) => {
    switch (status) {
      case "Pending":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-status-waiting/10 px-2.5 py-0.5 text-xs font-medium text-status-waiting">
            <AlertCircle className="h-3 w-3" />
            Pending
          </span>
        );
      case "Received":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-status-new/10 px-2.5 py-0.5 text-xs font-medium text-status-new">
            <Check className="h-3 w-3" />
            Received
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

  const pendingCount = allVerifications.filter((v) => v.status === "Pending").length;
  const receivedCount = allVerifications.filter((v) => v.status === "Received").length;
  const appliedCount = allVerifications.filter((v) => v.status === "Applied").length;

  return (
    <div className="p-4">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Third-Party Verifications
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Email correspondence and documentation for verification requests
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* Applicant Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1 rounded border border-border px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted">
                <Filter className="h-3 w-3" />
                {applicantFilter === "all" ? "All Applicants" : applicantFilter.split(" ")[0]}
                <ChevronDown className="h-3 w-3" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setApplicantFilter("all")}>
                All Applicants
              </DropdownMenuItem>
              {uniqueApplicants.map((applicant) => (
                <DropdownMenuItem
                  key={applicant}
                  onClick={() => setApplicantFilter(applicant)}
                >
                  {applicant}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Status Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1 rounded border border-border px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted">
                <Filter className="h-3 w-3" />
                {filter === "all" ? "All Statuses" : filter}
                <ChevronDown className="h-3 w-3" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setFilter("all")}>
                All Statuses
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter("Pending")}>
                Pending
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter("Received")}>
                Received
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter("Applied")}>
                Applied
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <button 
            onClick={() => setUploadModalOpen(true)}
            className="flex items-center gap-1 rounded bg-primary-dark px-3 py-1.5 text-xs font-medium text-primary-dark-foreground hover:bg-primary-dark/90"
          >
            <Upload className="h-3 w-3" />
            Upload Verifications
          </button>
        </div>
      </div>

      {/* Verification Cards */}
      <div className="space-y-3">
        {filteredVerifications.map((verification) => {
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
              <div className="flex items-start justify-between p-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    {getCategoryBadge(verification.category)}
                    <span className="text-sm font-semibold text-foreground">
                      {verification.title}
                    </span>
                    {getStatusBadge(verification.status)}
                  </div>
                  <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                    <span>Type: {verification.type}</span>
                    <span>•</span>
                    <span>Source: {verification.source}</span>
                    <span>•</span>
                    <span>Applicant: {verification.applicant}</span>
                  </div>
                  {verification.verifiedBy && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">Verified by:</span> {verification.verifiedBy}
                      {verification.verifiedDate && ` • ${verification.verifiedDate}`}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {verification.status === "Pending" && (
                    <button className="flex items-center gap-1 rounded bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/90">
                      <Upload className="h-3 w-3" />
                      Upload
                    </button>
                  )}
                  {(hasEmailThread || hasPhoneCall || verification.document) && (
                    <button 
                      onClick={() => toggleCard(verification.id)}
                      className="flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-3 w-3" />
                          Hide Details
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3 w-3" />
                          View Details
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Pending State Banner */}
              {verification.status === "Pending" && (
                <div className="border-t border-dashed border-status-waiting/30 bg-status-waiting/5 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Clock className="h-4 w-4 text-status-waiting" />
                    <div>
                      <p className="text-sm font-medium text-status-waiting">
                        Awaiting response
                      </p>
                      {verification.deadline && (
                        <p className="text-xs text-muted-foreground">
                          Deadline: {verification.deadline}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Expanded Content */}
              {isExpanded && (
                <div className="border-t border-border bg-muted/20 p-4">
                  {/* Email Thread */}
                  {hasEmailThread && (
                    <div className="mb-4">
                      <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Mail className="h-4 w-4 text-primary" />
                        Email Thread ({verification.emailThread!.length} messages)
                      </h4>
                      <div className="space-y-3">
                        {verification.emailThread!.map((email, idx) => (
                          <div key={idx} className="rounded border border-border bg-card p-4">
                            <div className="mb-2 flex items-start justify-between">
                              <div>
                                <p className="text-xs text-muted-foreground">
                                  From: <span className="font-medium text-foreground">{email.from}</span>
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  To: {email.to}
                                </p>
                              </div>
                              <span className="text-xs text-muted-foreground">{email.date}</span>
                            </div>
                            <p className="mb-2 text-sm font-medium text-foreground">{email.subject}</p>
                            <p className="whitespace-pre-line text-sm text-muted-foreground">
                              {email.body}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Phone Call Recording */}
                  {hasPhoneCall && (
                    <div className="mb-4">
                      <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Phone className="h-4 w-4 text-primary" />
                        Phone Call Recording
                      </h4>
                      <div className="rounded border border-border bg-card p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                              <Phone className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-foreground">
                                {verification.phoneCall!.direction === "outbound" ? "Outbound Call" : "Inbound Call"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {verification.phoneCall!.date} • Duration: {verification.phoneCall!.duration}
                              </p>
                            </div>
                          </div>
                          {verification.phoneCall!.recordingAvailable && (
                            <button className="flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted">
                              ▶ Play Recording
                            </button>
                          )}
                        </div>
                        <p className="mt-3 text-sm text-muted-foreground">
                          <span className="font-medium text-foreground">Summary:</span> {verification.phoneCall!.summary}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Supporting Documents */}
                  {verification.document && (
                    <div>
                      <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                        <FileText className="h-4 w-4 text-primary" />
                        Supporting Documents
                      </h4>
                      <div className="rounded border border-border bg-card p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium text-link">{verification.document}</span>
                          </div>
                          <button className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
                            <Eye className="h-3 w-3" />
                            View
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredVerifications.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded border border-border bg-card py-12 text-center">
          <ExternalLink className="mb-2 h-8 w-8 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">
            No verification requests match the selected filters.
          </p>
        </div>
      )}

      {/* Summary Stats */}
      <div className="mt-4 flex items-center gap-4 rounded border border-border bg-muted/20 px-4 py-3">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Total:</span>
          <span className="font-medium text-foreground">
            {allVerifications.length}
          </span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2 text-sm">
          <span className="text-status-waiting">Pending:</span>
          <span className="font-medium text-status-waiting">{pendingCount}</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2 text-sm">
          <span className="text-link">Received:</span>
          <span className="font-medium text-link">{receivedCount}</span>
        </div>
        <div className="h-4 w-px bg-border" />
        <div className="flex items-center gap-2 text-sm">
          <span className="text-status-new">Applied:</span>
          <span className="font-medium text-status-new">{appliedCount}</span>
        </div>
      </div>

      {/* Upload Verification Modal */}
      <UploadVerificationModal
        open={uploadModalOpen}
        onOpenChange={setUploadModalOpen}
      />
    </div>
  );
};

export default ThirdPartyVerificationsTab;
