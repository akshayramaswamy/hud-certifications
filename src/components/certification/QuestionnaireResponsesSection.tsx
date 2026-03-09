import { useState } from "react";
import { 
  Check, 
  AlertTriangle, 
  ChevronRight, 
  ChevronUp,
  Users,
  Wallet,
  CreditCard,
  ClipboardList,
  Minus
} from "lucide-react";
import { questionnaireByApplicant } from "@/data/verification-data";

interface QuestionnaireResponsesSectionProps {
  applicantId: string;
}

const QuestionnaireResponsesSection = ({ applicantId }: QuestionnaireResponsesSectionProps) => {
  const [expandedCategories, setExpandedCategories] = useState<string[]>(["Income"]);
  
  const questionnaireData = questionnaireByApplicant[applicantId];

  if (!questionnaireData) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <ClipboardList className="mb-2 h-8 w-8 text-muted-foreground/50" />
        <p className="text-sm text-muted-foreground">No questionnaire responses available.</p>
      </div>
    );
  }

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev =>
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  // Group responses by category
  const groupedResponses = questionnaireData.responses.reduce((acc, response) => {
    if (!acc[response.category]) {
      acc[response.category] = [];
    }
    acc[response.category].push(response);
    return acc;
  }, {} as Record<string, typeof questionnaireData.responses>);

  const categoryIcons: Record<string, React.ElementType> = {
    "Household": Users,
    "Income": Wallet,
    "Assets": CreditCard,
  };

  const discrepancyCount = questionnaireData.responses.filter(r => r.hasDiscrepancy).length;

  const getAnswerDisplay = (answer: string, hasDiscrepancy?: boolean) => {
    const isYes = answer.toLowerCase().startsWith("yes");
    const isNo = answer.toLowerCase() === "no";
    
    return (
      <div className="flex items-center gap-2">
        {isYes ? (
          <div className="flex items-center gap-1.5">
            <div className="flex h-4 w-4 items-center justify-center rounded-full bg-status-new">
              <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
            </div>
            <span className="text-sm font-medium text-foreground">{answer}</span>
          </div>
        ) : isNo ? (
          <div className="flex items-center gap-1.5">
            <div className="flex h-4 w-4 items-center justify-center rounded-full bg-muted">
              <Minus className="h-2.5 w-2.5 text-muted-foreground" strokeWidth={3} />
            </div>
            <span className="text-sm text-muted-foreground">No</span>
          </div>
        ) : (
          <span className="text-sm font-medium text-foreground">{answer}</span>
        )}
        {hasDiscrepancy && (
          <span className="inline-flex items-center gap-1 rounded bg-status-waiting/10 px-1.5 py-0.5 text-xs font-medium text-status-waiting">
            <AlertTriangle className="h-3 w-3" />
            Discrepancy
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header with completion date */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Completed on {questionnaireData.completedDate}
        </p>
        {discrepancyCount > 0 && (
          <span className="inline-flex items-center gap-1 rounded border border-status-waiting/30 bg-status-waiting/10 px-2.5 py-1 text-xs font-medium text-status-waiting">
            <AlertTriangle className="h-3 w-3" />
            {discrepancyCount} discrepanc{discrepancyCount === 1 ? "y" : "ies"} detected
          </span>
        )}
      </div>

      {/* Collapsible Categories */}
      <div className="rounded border border-border bg-card">
        {Object.entries(groupedResponses).map(([category, responses], idx) => {
          const isExpanded = expandedCategories.includes(category);
          const CategoryIcon = categoryIcons[category] || ClipboardList;
          const categoryDiscrepancies = responses.filter(r => r.hasDiscrepancy).length;
          
          return (
            <div
              key={category}
              className={idx !== Object.keys(groupedResponses).length - 1 ? "border-b border-border" : ""}
            >
              <button
                onClick={() => toggleCategory(category)}
                className="flex w-full items-center justify-between px-4 py-4 text-left hover:bg-muted/30"
              >
                <div className="flex items-center gap-3">
                  <CategoryIcon className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-foreground">{category}</span>
                  <span className="text-xs text-muted-foreground">({responses.length} questions)</span>
                  {categoryDiscrepancies > 0 && (
                    <span className="inline-flex items-center gap-1 rounded bg-status-waiting/10 px-1.5 py-0.5 text-xs font-medium text-status-waiting">
                      <AlertTriangle className="h-3 w-3" />
                      {categoryDiscrepancies}
                    </span>
                  )}
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                )}
              </button>
              {isExpanded && (
                <div className="border-t border-border bg-muted/10 px-4 py-3">
                  <div className="space-y-2">
                    {responses.map((item, qIdx) => (
                      <div
                        key={qIdx}
                        className={`flex items-center justify-between rounded px-3 py-3 ${
                          item.hasDiscrepancy 
                            ? "border border-status-waiting/20 bg-status-waiting/5" 
                            : "bg-background"
                        }`}
                      >
                        <div className="flex-1">
                          <span className="text-sm text-foreground">{item.question}</span>
                          {item.discrepancyNote && (
                            <p className="mt-1 text-xs text-status-waiting">
                              {item.discrepancyNote}
                            </p>
                          )}
                        </div>
                        {getAnswerDisplay(item.answer, item.hasDiscrepancy)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default QuestionnaireResponsesSection;
