// KeyFindings Component
// Displays summary of changes, action items, and insights from certification comparison

import { AlertTriangle, CheckCircle, Info, ArrowRight, AlertCircle } from 'lucide-react';
import { ActionItem, ChangeInsight, ComparisonInsights, ActionPriority } from '@/hooks/useComparisonInsights';

interface KeyFindingsProps {
  insights: ComparisonInsights;
}

/**
 * Get badge color based on priority
 */
function getPriorityStyles(priority: ActionPriority): { bg: string; text: string; border: string } {
  switch (priority) {
    case 'HIGH':
      return {
        bg: 'bg-red-100 dark:bg-red-900/30',
        text: 'text-red-700 dark:text-red-400',
        border: 'border-red-200 dark:border-red-800',
      };
    case 'MEDIUM':
      return {
        bg: 'bg-yellow-100 dark:bg-yellow-900/30',
        text: 'text-yellow-700 dark:text-yellow-400',
        border: 'border-yellow-200 dark:border-yellow-800',
      };
    case 'LOW':
      return {
        bg: 'bg-blue-100 dark:bg-blue-900/30',
        text: 'text-blue-700 dark:text-blue-400',
        border: 'border-blue-200 dark:border-blue-800',
      };
    case 'INFO':
      return {
        bg: 'bg-gray-100 dark:bg-gray-800',
        text: 'text-gray-700 dark:text-gray-400',
        border: 'border-gray-200 dark:border-gray-700',
      };
  }
}

/**
 * Get icon and color for insight type
 */
function getInsightIcon(type: ChangeInsight['type']) {
  switch (type) {
    case 'positive':
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    case 'negative':
      return <AlertTriangle className="h-4 w-4 text-red-500" />;
    case 'neutral':
      return <ArrowRight className="h-4 w-4 text-yellow-500" />;
    case 'info':
      return <Info className="h-4 w-4 text-blue-500" />;
  }
}

/**
 * Priority badge component
 */
function PriorityBadge({ priority }: { priority: ActionPriority }) {
  const styles = getPriorityStyles(priority);
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${styles.bg} ${styles.text}`}>
      {priority}
    </span>
  );
}

/**
 * Action item row component
 */
function ActionItemRow({ item }: { item: ActionItem }) {
  const styles = getPriorityStyles(item.priority);
  return (
    <div className={`flex items-start gap-3 p-3 rounded-lg border ${styles.border} ${styles.bg}`}>
      <AlertCircle className={`h-4 w-4 mt-0.5 ${styles.text}`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`text-sm font-medium ${styles.text}`}>{item.title}</span>
          <PriorityBadge priority={item.priority} />
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
      </div>
    </div>
  );
}

/**
 * Change insight row component
 */
function InsightRow({ insight }: { insight: ChangeInsight }) {
  return (
    <div className="flex items-start gap-3 py-2">
      {getInsightIcon(insight.type)}
      <div className="flex-1 min-w-0">
        <span className="text-sm font-medium text-foreground">{insight.title}</span>
        <p className="text-xs text-muted-foreground">{insight.description}</p>
      </div>
    </div>
  );
}

/**
 * Key Findings component for certification comparison
 * Shows summary stats, action items, and change insights
 */
export function KeyFindings({ insights }: KeyFindingsProps) {
  const { actionItems, insights: changeInsights, summary } = insights;

  // Don't render if no findings
  if (summary.totalChanges === 0 && actionItems.length === 0) {
    return null;
  }

  // Sort action items by priority
  const sortedActionItems = [...actionItems].sort((a, b) => {
    const priorityOrder: Record<ActionPriority, number> = { HIGH: 0, MEDIUM: 1, LOW: 2, INFO: 3 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  return (
    <div className="border-b border-border p-4 space-y-4">
      {/* Summary Row */}
      <div className="flex items-center gap-4">
        <h4 className="text-sm font-semibold text-foreground">Key Findings</h4>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-muted-foreground">
            <span className="font-medium text-foreground">{summary.totalChanges}</span> Changes
          </span>
          <span className="text-muted-foreground">|</span>
          <span className="text-muted-foreground">
            <span className="font-medium text-foreground">{summary.actionsRequired}</span> Actions Required
          </span>
          {summary.highPriority > 0 && (
            <>
              <span className="text-muted-foreground">|</span>
              <span className="text-red-600 dark:text-red-400">
                <span className="font-medium">{summary.highPriority}</span> High Priority
              </span>
            </>
          )}
        </div>
      </div>

      {/* Action Items */}
      {sortedActionItems.length > 0 && (
        <div className="space-y-2">
          <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Action Items
          </h5>
          <div className="space-y-2">
            {sortedActionItems.map((item) => (
              <ActionItemRow key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}

      {/* Change Insights */}
      {changeInsights.length > 0 && (
        <div className="space-y-2">
          <h5 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Changes Summary
          </h5>
          <div className="divide-y divide-border">
            {changeInsights.map((insight) => (
              <InsightRow key={insight.id} insight={insight} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default KeyFindings;
