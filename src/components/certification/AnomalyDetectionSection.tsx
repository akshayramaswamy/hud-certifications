import { Check, X, ShieldAlert, Minus, Upload } from "lucide-react";
import { anomalyByApplicant } from "@/data/verification-data";

interface AnomalyDetectionSectionProps {
  applicantId: string;
  onRequestFix?: (checkName: string, details: string) => void;
}

const AnomalyDetectionSection = ({ applicantId, onRequestFix }: AnomalyDetectionSectionProps) => {
  const anomalyData = anomalyByApplicant[applicantId];

  if (!anomalyData) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <ShieldAlert className="mb-2 h-8 w-8 text-muted-foreground/50" />
        <p className="text-sm text-muted-foreground">No anomaly detection data available.</p>
      </div>
    );
  }

  const getResultIcon = (result: "Pass" | "Fail" | "N/A") => {
    switch (result) {
      case "Pass":
        return (
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-status-new">
            <Check className="h-3 w-3 text-white" strokeWidth={3} />
          </div>
        );
      case "Fail":
        return (
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-destructive">
            <X className="h-3 w-3 text-white" strokeWidth={3} />
          </div>
        );
      case "N/A":
        return (
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-muted-foreground/50">
            <Minus className="h-3 w-3 text-white" strokeWidth={3} />
          </div>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Status Banner */}
      <div className={`flex items-center gap-2 rounded border px-4 py-3 ${
        anomalyData.status === "Pass" 
          ? "border-status-new/30 bg-status-new/10" 
          : anomalyData.status === "Risk"
          ? "border-status-waiting/30 bg-status-waiting/10"
          : "border-destructive/30 bg-destructive/10"
      }`}>
        {anomalyData.status === "Pass" ? (
          <Check className="h-4 w-4 text-status-new" />
        ) : anomalyData.status === "Risk" ? (
          <ShieldAlert className="h-4 w-4 text-status-waiting" />
        ) : (
          <X className="h-4 w-4 text-destructive" />
        )}
        <span className={`text-sm font-medium ${
          anomalyData.status === "Pass" ? "text-status-new" : 
          anomalyData.status === "Risk" ? "text-status-waiting" : "text-destructive"
        }`}>
          {anomalyData.summary}
        </span>
      </div>

      {/* Checks List */}
      <div className="rounded border border-border bg-card">
        <div className="border-b border-border px-4 py-3">
          <h4 className="text-sm font-semibold text-foreground">Section 8 PBRA Compliance Checks</h4>
          <p className="text-xs text-muted-foreground mt-0.5">EIV · Consent Forms · Income Verification · TRACS Readiness</p>
        </div>
        <div className="divide-y divide-border">
          {anomalyData.checks.map((check, idx) => (
            <div 
              key={idx} 
              className={`px-4 py-4 ${
                check.result === "Fail" ? "bg-destructive/5" : ""
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">{check.name}</span>
                    {check.result === "Fail" && (
                      <span className="rounded bg-destructive/10 px-1.5 py-0.5 text-xs font-medium text-destructive">
                        Action Required
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{check.explanation}</p>
                  {check.details && (
                    <p className="mt-2 rounded bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                      {check.details}
                    </p>
                  )}
                  {check.result === "Fail" && onRequestFix && (
                    <button
                      onClick={() => onRequestFix(check.name, check.details || check.explanation)}
                      className="mt-2 flex items-center gap-1 rounded border border-primary px-2 py-1 text-xs font-medium text-primary hover:bg-primary/5"
                    >
                      <Upload className="h-3 w-3" />
                      Request Fix
                    </button>
                  )}
                </div>
                <div className="ml-4 flex items-center gap-2">
                  {getResultIcon(check.result)}
                  <span className={`text-xs font-medium ${
                    check.result === "Pass" ? "text-status-new" : 
                    check.result === "N/A" ? "text-muted-foreground" : "text-destructive"
                  }`}>
                    {check.result}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnomalyDetectionSection;
