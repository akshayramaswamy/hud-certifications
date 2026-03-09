// ComparisonSection Component
// Collapsible section for comparison categories

import { useState } from 'react';
import { ChevronRight, ChevronUp } from 'lucide-react';

interface ComparisonSectionProps {
  title: string;
  icon: React.ReactNode;
  summary?: string | React.ReactNode;
  defaultExpanded?: boolean;
  children: React.ReactNode;
  badge?: React.ReactNode;
}

/**
 * Collapsible section for comparison categories
 */
export function ComparisonSection({
  title,
  icon,
  summary,
  defaultExpanded = false,
  children,
  badge,
}: ComparisonSectionProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <div className="rounded border border-border bg-card">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-muted/30 transition-colors"
      >
        <div className="flex items-center gap-2 flex-1">
          <span className="text-primary">{icon}</span>
          <span className="text-sm font-medium text-foreground">{title}</span>
          {summary && (
            <span className="text-xs text-muted-foreground ml-2">
              {summary}
            </span>
          )}
          {badge && <span className="ml-auto mr-4">{badge}</span>}
        </div>
        {isExpanded ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </button>
      {isExpanded && (
        <div className="border-t border-border bg-muted/10 p-4">
          {children}
        </div>
      )}
    </div>
  );
}

interface ComparisonRowProps {
  cells: React.ReactNode[];
  changeType?: 'added' | 'removed' | 'changed' | 'unchanged';
}

/**
 * Row for comparison tables with change highlighting
 */
export function ComparisonRow({ cells, changeType = 'unchanged' }: ComparisonRowProps) {
  const bgStyles = {
    added: 'bg-green-50 dark:bg-green-900/10',
    removed: 'bg-red-50 dark:bg-red-900/10',
    changed: 'bg-yellow-50 dark:bg-yellow-900/10',
    unchanged: '',
  };

  const borderStyles = {
    added: 'border-l-2 border-l-green-500',
    removed: 'border-l-2 border-l-red-500',
    changed: 'border-l-2 border-l-yellow-500',
    unchanged: 'border-l-2 border-l-transparent',
  };

  return (
    <tr className={`${bgStyles[changeType]} ${borderStyles[changeType]} border-b border-border/50 last:border-b-0`}>
      {cells.map((cell, idx) => (
        <td key={idx} className="px-3 py-2 text-sm">
          {cell}
        </td>
      ))}
    </tr>
  );
}

interface ComparisonTableProps {
  headers: string[];
  children: React.ReactNode;
}

/**
 * Table for comparison data
 */
export function ComparisonTable({ headers, children }: ComparisonTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/30">
            {headers.map((header, idx) => (
              <th
                key={idx}
                className="px-3 py-2 text-left text-xs font-medium text-muted-foreground"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

interface NoChangesMessageProps {
  message?: string;
}

/**
 * Message for sections with no changes
 */
export function NoChangesMessage({ message = 'No changes detected' }: NoChangesMessageProps) {
  return (
    <div className="text-center py-4 text-sm text-muted-foreground">
      {message}
    </div>
  );
}
