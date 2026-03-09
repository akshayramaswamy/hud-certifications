// Tasks Page - Third Party Verification Tasks
// EliseAI-style layout with sidebar + conversation view
import { useState } from "react";
import DashboardLayout from "@/layouts/DashboardLayout";
import {
  CheckCircle,
  Clock,
  Mail,
  Upload,
  Send,
  AlertTriangle,
  FileText,
  Building2,
  User,
  Calendar,
  ExternalLink,
  MessageSquare,
} from "lucide-react";
import { allVerifications, Verification } from "@/data/verification-data";
import { Link } from "react-router-dom";

const TasksPage = () => {
  const [selectedVerificationId, setSelectedVerificationId] = useState<string>(
    allVerifications.find(v => v.status === "Pending")?.id || allVerifications[0]?.id || ""
  );

  const selectedVerification = allVerifications.find(v => v.id === selectedVerificationId);

  // Count by status
  const receivedCount = allVerifications.filter(v => v.status === "Received").length;
  const pendingCount = allVerifications.filter(v => v.status === "Pending").length;

  return (
    <DashboardLayout>
      <div className="flex h-[calc(100vh-64px)] bg-background">
        {/* Left Sidebar - Verification List */}
        <div className="w-[320px] border-r border-border flex flex-col bg-card">
          {/* Sidebar Header */}
          <div className="border-b border-border px-4 py-4">
            <h2 className="text-lg font-semibold text-foreground">Verifications</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {pendingCount} pending, {receivedCount} received
            </p>
          </div>

          {/* Verification List */}
          <div className="flex-1 overflow-y-auto">
            {allVerifications.map((verification) => {
              const isSelected = verification.id === selectedVerificationId;
              const isPending = verification.status === "Pending";
              const emailCount = verification.emailThread?.length || 0;

              return (
                <button
                  key={verification.id}
                  onClick={() => setSelectedVerificationId(verification.id)}
                  className={`w-full text-left px-4 py-3 border-b border-border transition-colors ${
                    isSelected
                      ? "bg-primary/5 border-l-2 border-l-primary"
                      : "hover:bg-muted/50"
                  } ${isPending ? "border-l-2 border-l-status-waiting" : ""}`}
                >
                  <div className="flex items-start gap-3">
                    {/* Status Icon */}
                    <div className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded-full ${
                      isPending
                        ? "bg-status-waiting/10 text-status-waiting"
                        : "bg-status-new/10 text-status-new"
                    }`}>
                      {isPending ? (
                        <AlertTriangle className="h-3 w-3" />
                      ) : (
                        <CheckCircle className="h-3 w-3" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground truncate">
                          {verification.title}
                        </span>
                        {isPending && (
                          <span className="flex-shrink-0 rounded bg-status-waiting/10 px-1.5 py-0.5 text-[10px] font-medium text-status-waiting">
                            PENDING
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground truncate">
                        {verification.applicant} - {verification.source}
                      </p>
                      {emailCount > 0 && (
                        <div className="mt-1 flex items-center gap-1 text-[10px] text-muted-foreground">
                          <Mail className="h-3 w-3" />
                          <span>{emailCount} email{emailCount !== 1 ? "s" : ""}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Sidebar Footer */}
          <div className="border-t border-border px-4 py-3 bg-muted/30">
            <div className="flex items-center gap-2 text-sm">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-status-new/10">
                <CheckCircle className="h-3 w-3 text-status-new" />
              </div>
              <span className="text-muted-foreground">
                <span className="font-medium text-foreground">{receivedCount}</span> Ready
              </span>
            </div>
          </div>
        </div>

        {/* Main Content - Selected Verification Details */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {selectedVerification ? (
            <>
              {/* Header */}
              <div className="border-b border-border bg-card px-6 py-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <h1 className="text-xl font-semibold text-foreground">
                        {selectedVerification.title}
                      </h1>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        selectedVerification.status === "Pending"
                          ? "bg-status-waiting/10 text-status-waiting"
                          : "bg-status-new/10 text-status-new"
                      }`}>
                        {selectedVerification.status}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <User className="h-4 w-4" />
                        <span>{selectedVerification.applicant}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Building2 className="h-4 w-4" />
                        <span>{selectedVerification.source}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4" />
                        <span>Requested: {selectedVerification.requestedDate}</span>
                      </div>
                      {selectedVerification.deadline && (
                        <div className="flex items-center gap-1.5 text-status-waiting">
                          <Clock className="h-4 w-4" />
                          <span>Due: {selectedVerification.deadline}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <Link
                    to="/application/489"
                    className="flex items-center gap-1.5 text-sm font-medium text-link hover:underline"
                  >
                    View Certification
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Suggested Action Banner (for pending items) */}
              {selectedVerification.status === "Pending" && (
                <div className="border-b border-dashed border-status-waiting/30 bg-amber-50/50 px-6 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-status-waiting/20">
                      <FileText className="h-4 w-4 text-status-waiting" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        Suggested: Request tenant self-affidavit
                      </p>
                      <p className="text-xs text-muted-foreground">
                        If employer verification is unavailable, request a signed affidavit from the tenant.
                      </p>
                    </div>
                    <button className="rounded border border-status-waiting/30 bg-white px-3 py-1.5 text-sm font-medium text-status-waiting hover:bg-status-waiting/5">
                      Send Affidavit Request
                    </button>
                  </div>
                </div>
              )}

              {/* Email Conversation Thread */}
              <div className="flex-1 overflow-y-auto p-6">
                {selectedVerification.emailThread && selectedVerification.emailThread.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-4">
                      <MessageSquare className="h-5 w-5 text-primary" />
                      <h3 className="text-base font-semibold text-foreground">
                        Email Conversation
                      </h3>
                      <span className="text-sm text-muted-foreground">
                        ({selectedVerification.emailThread.length} message{selectedVerification.emailThread.length !== 1 ? "s" : ""})
                      </span>
                    </div>

                    {selectedVerification.emailThread.map((email, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-border bg-card overflow-hidden"
                      >
                        {/* Email Header */}
                        <div className="border-b border-border bg-muted/30 px-4 py-3">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">From:</span>
                                <span className="text-sm font-medium text-foreground">{email.from}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">To:</span>
                                <span className="text-sm text-foreground">{email.to}</span>
                              </div>
                            </div>
                            <span className="text-xs text-muted-foreground">{email.date}</span>
                          </div>
                          <div className="mt-2 flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">Subject:</span>
                            <span className="text-sm font-medium text-foreground">{email.subject}</span>
                          </div>
                        </div>

                        {/* Email Body */}
                        <div className="px-4 py-4">
                          <p className="whitespace-pre-line text-sm text-foreground leading-relaxed">
                            {email.body}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <Mail className="h-12 w-12 text-muted-foreground/30 mb-4" />
                    <h3 className="text-lg font-medium text-foreground">No Email History</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      No correspondence has been recorded for this verification.
                    </p>
                  </div>
                )}

                {/* Outreach Timeline */}
                {selectedVerification.outreachAttempts && selectedVerification.outreachAttempts.length > 0 && (
                  <div className="mt-6">
                    <div className="flex items-center gap-2 mb-3">
                      <Clock className="h-4 w-4 text-primary" />
                      <h4 className="text-sm font-semibold text-foreground">Outreach Timeline</h4>
                    </div>
                    <div className="space-y-2">
                      {selectedVerification.outreachAttempts.map((attempt, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-3 rounded border border-border bg-card px-3 py-2"
                        >
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                          </div>
                          <div className="flex-1">
                            <span className="text-sm text-foreground">{attempt.type}</span>
                            <span className="mx-2 text-muted-foreground">-</span>
                            <span className="text-sm text-muted-foreground">{attempt.status}</span>
                          </div>
                          <span className="text-xs text-muted-foreground">{attempt.date}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Bar */}
              <div className="border-t border-border bg-card px-6 py-4">
                <div className="flex items-center gap-3">
                  <button className="flex items-center gap-2 rounded bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                    <Upload className="h-4 w-4" />
                    Upload Verification
                  </button>
                  <button className="flex items-center gap-2 rounded border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted">
                    <Send className="h-4 w-4" />
                    Send Follow-up Email
                  </button>
                  {selectedVerification.status === "Pending" && (
                    <button className="flex items-center gap-2 rounded border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted">
                      <FileText className="h-4 w-4" />
                      Request Self-Affidavit
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center">
              <div className="text-center">
                <CheckCircle className="mx-auto h-12 w-12 text-status-new" />
                <h3 className="mt-4 text-lg font-semibold text-foreground">All caught up!</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  No verifications to display.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default TasksPage;
