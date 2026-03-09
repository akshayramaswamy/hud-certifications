import { useState } from "react";
import {
  Check,
  ChevronRight,
  ChevronUp,
  AlertTriangle,
  Users,
  Wallet,
  CreditCard,
  Minus,
} from "lucide-react";

// Mock data for questionnaire answers
const questionnaireAnswers: Record<string, {
  household: Array<{ question: string; answer: string; flagged?: boolean }>;
  income: Array<{ question: string; answer: string; flagged?: boolean }>;
  assets: Array<{ question: string; answer: string; flagged?: boolean }>;
}> = {
  "1": { // Riccardo Garcia
    household: [
      { question: "Are all occupants full-time students?", answer: "No" },
      { question: "Is any household member disabled?", answer: "No" },
      { question: "Is any member a veteran?", answer: "No" },
      { question: "Will any minor live in the unit at least 50% of the time?", answer: "N/A" },
    ],
    income: [
      { question: "Employment Wages/Salaries?", answer: "Yes" },
      { question: "Social Security Income?", answer: "No" },
      { question: "Supplemental Security Income (SSI)?", answer: "Yes" },
      { question: "Child Support?", answer: "No", flagged: true }, // Discrepancy - has documents
      { question: "Recurring Monetary Contributions?", answer: "No" },
      { question: "Self-Employment?", answer: "No" },
      { question: "Unemployment Benefits?", answer: "No" },
      { question: "Public Assistance?", answer: "No" },
    ],
    assets: [
      { question: "Checking Accounts?", answer: "Yes" },
      { question: "Savings Accounts?", answer: "No" },
      { question: "Prepaid Card Accounts?", answer: "No" },
      { question: "Cryptocurrency?", answer: "No" },
      { question: "Real Estate / Real Property?", answer: "No" },
      { question: "Retirement Accounts (401k, IRA)?", answer: "No" },
      { question: "Stocks, Bonds, or Mutual Funds?", answer: "No" },
    ],
  },
  "2": { // Maria Garcia
    household: [
      { question: "Are all occupants full-time students?", answer: "No" },
      { question: "Is any household member disabled?", answer: "No" },
      { question: "Is any member a veteran?", answer: "No" },
      { question: "Will any minor live in the unit at least 50% of the time?", answer: "No" },
    ],
    income: [
      { question: "Employment Wages/Salaries?", answer: "Yes", flagged: true }, // Part-time at Target - VOE pending
      { question: "Social Security Income?", answer: "No" },
      { question: "Supplemental Security Income (SSI)?", answer: "No" },
      { question: "Child Support?", answer: "No" },
      { question: "Recurring Monetary Contributions?", answer: "Yes" },
      { question: "Self-Employment?", answer: "No" },
      { question: "Unemployment Benefits?", answer: "No" },
      { question: "Public Assistance?", answer: "No" },
    ],
    assets: [
      { question: "Checking Accounts?", answer: "No" },
      { question: "Savings Accounts?", answer: "No" },
      { question: "Prepaid Card Accounts?", answer: "No" },
      { question: "Cryptocurrency?", answer: "No" },
      { question: "Real Estate / Real Property?", answer: "No" },
      { question: "Retirement Accounts (401k, IRA)?", answer: "No" },
      { question: "Stocks, Bonds, or Mutual Funds?", answer: "No" },
    ],
  },
};

interface QuestionnaireSectionProps {
  applicantId: string;
}

const QuestionnaireSection = ({ applicantId }: QuestionnaireSectionProps) => {
  const [expandedCategories, setExpandedCategories] = useState<string[]>(["household"]);
  
  const answers = questionnaireAnswers[applicantId] || {
    household: [],
    income: [],
    assets: [],
  };

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev =>
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  const categories = [
    { id: "household", title: "Household Questions", icon: Users, data: answers.household },
    { id: "income", title: "Income Questions", icon: Wallet, data: answers.income },
    { id: "assets", title: "Asset Questions", icon: CreditCard, data: answers.assets },
  ];

  const getAnswerDisplay = (answer: string, flagged?: boolean) => {
    if (answer === "Yes") {
      return (
        <div className="flex items-center gap-1.5">
          <div className="flex h-4 w-4 items-center justify-center rounded-full bg-status-new">
            <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
          </div>
          <span className="text-sm font-medium text-status-new">Yes</span>
          {flagged && (
            <span className="ml-2 inline-flex items-center gap-1 rounded bg-status-waiting/10 px-1.5 py-0.5 text-xs font-medium text-status-waiting">
              <AlertTriangle className="h-3 w-3" />
              Discrepancy
            </span>
          )}
        </div>
      );
    }
    if (answer === "No") {
      return (
        <div className="flex items-center gap-1.5">
          <div className="flex h-4 w-4 items-center justify-center rounded-full bg-muted">
            <Minus className="h-2.5 w-2.5 text-muted-foreground" strokeWidth={3} />
          </div>
          <span className="text-sm text-muted-foreground">No</span>
          {flagged && (
            <span className="ml-2 inline-flex items-center gap-1 rounded bg-status-waiting/10 px-1.5 py-0.5 text-xs font-medium text-status-waiting">
              <AlertTriangle className="h-3 w-3" />
              Discrepancy
            </span>
          )}
        </div>
      );
    }
    return (
      <span className="text-sm text-muted-foreground">{answer}</span>
    );
  };

  const countDiscrepancies = () => {
    return [
      ...answers.household,
      ...answers.income,
      ...answers.assets,
    ].filter(a => a.flagged).length;
  };

  const discrepancyCount = countDiscrepancies();

  return (
    <div className="space-y-4">
      {/* Summary Header */}
      {discrepancyCount > 0 && (
        <div className="flex items-center gap-2 rounded border border-status-waiting/30 bg-status-waiting/10 px-4 py-3">
          <AlertTriangle className="h-4 w-4 text-status-waiting" />
          <span className="text-sm font-medium text-status-waiting">
            {discrepancyCount} discrepanc{discrepancyCount === 1 ? "y" : "ies"} detected between questionnaire answers and verified documents
          </span>
        </div>
      )}

      {/* Collapsible Categories */}
      <div className="rounded border border-border bg-card">
        {categories.map((category, idx) => {
          const isExpanded = expandedCategories.includes(category.id);
          const categoryDiscrepancies = category.data.filter(q => q.flagged).length;
          
          return (
            <div
              key={category.id}
              className={idx !== categories.length - 1 ? "border-b border-border" : ""}
            >
              <button
                onClick={() => toggleCategory(category.id)}
                className="flex w-full items-center justify-between px-4 py-4 text-left hover:bg-muted/30"
              >
                <div className="flex items-center gap-3">
                  <category.icon className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-foreground">{category.title}</span>
                  <span className="text-xs text-muted-foreground">({category.data.length} questions)</span>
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
                    {category.data.map((item, qIdx) => (
                      <div
                        key={qIdx}
                        className={`flex items-center justify-between rounded px-3 py-2 ${
                          item.flagged ? "bg-status-waiting/5 border border-status-waiting/20" : "bg-background"
                        }`}
                      >
                        <span className="text-sm text-foreground">{item.question}</span>
                        {getAnswerDisplay(item.answer, item.flagged)}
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

export default QuestionnaireSection;
