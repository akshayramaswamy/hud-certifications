// DiffHighlight Component
// Visual indicators for certification comparison changes

import { ChangeType } from '@/hooks/useCertificationComparison';
import { ArrowUp, ArrowDown, Plus, Minus, Equal } from 'lucide-react';

interface DiffHighlightProps {
  changeType: ChangeType;
  children?: React.ReactNode;
  showIcon?: boolean;
  className?: string;
}

/**
 * Highlight wrapper for diff changes
 * Green for added, red for removed, yellow for changed, default for unchanged
 */
export function DiffHighlight({
  changeType,
  children,
  showIcon = true,
  className = '',
}: DiffHighlightProps) {
  const baseStyles = 'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium';

  const typeStyles: Record<ChangeType, string> = {
    added: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    removed: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    changed: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    unchanged: 'bg-gray-100 text-gray-600 dark:bg-gray-800/30 dark:text-gray-400',
  };

  const icons: Record<ChangeType, React.ReactNode> = {
    added: <Plus className="h-3 w-3" />,
    removed: <Minus className="h-3 w-3" />,
    changed: <ArrowUp className="h-3 w-3" />,
    unchanged: <Equal className="h-3 w-3" />,
  };

  return (
    <span className={`${baseStyles} ${typeStyles[changeType]} ${className}`}>
      {showIcon && icons[changeType]}
      {children}
    </span>
  );
}

interface ChangeIndicatorProps {
  changeType: ChangeType;
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Small icon indicator for change type
 */
export function ChangeIndicator({ changeType, size = 'sm' }: ChangeIndicatorProps) {
  const sizeStyles = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  };

  const colorStyles: Record<ChangeType, string> = {
    added: 'text-green-500',
    removed: 'text-red-500',
    changed: 'text-yellow-500',
    unchanged: 'text-gray-400',
  };

  const icons: Record<ChangeType, React.ReactNode> = {
    added: <Plus className={`${sizeStyles[size]} ${colorStyles[changeType]}`} />,
    removed: <Minus className={`${sizeStyles[size]} ${colorStyles[changeType]}`} />,
    changed: <ArrowUp className={`${sizeStyles[size]} ${colorStyles[changeType]}`} />,
    unchanged: <Equal className={`${sizeStyles[size]} ${colorStyles[changeType]}`} />,
  };

  return icons[changeType];
}

interface AmountChangeProps {
  prior?: number;
  current?: number;
  showPercent?: boolean;
  compact?: boolean;
}

/**
 * Display amount change with visual indicator
 */
export function AmountChange({ prior, current, showPercent = false, compact = false }: AmountChangeProps) {
  // Handle new items (no prior)
  if (prior === undefined && current !== undefined) {
    return (
      <span className="inline-flex items-center gap-1 text-green-600 dark:text-green-400">
        <Plus className="h-3 w-3" />
        <span className="font-medium">${current.toLocaleString()}</span>
        {!compact && <span className="text-xs">(NEW)</span>}
      </span>
    );
  }

  // Handle removed items (no current)
  if (current === undefined && prior !== undefined) {
    return (
      <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
        <Minus className="h-3 w-3" />
        <span className="font-medium line-through">${prior.toLocaleString()}</span>
        {!compact && <span className="text-xs">(REMOVED)</span>}
      </span>
    );
  }

  // Both exist - show change
  if (prior !== undefined && current !== undefined) {
    const change = current - prior;
    const percentChange = prior > 0 ? (change / prior) * 100 : 0;

    if (Math.abs(change) < 0.01) {
      // Unchanged
      return (
        <span className="text-muted-foreground">
          ${current.toLocaleString()}
        </span>
      );
    }

    const isPositive = change > 0;
    const colorClass = isPositive
      ? 'text-green-600 dark:text-green-400'
      : 'text-red-600 dark:text-red-400';

    return (
      <span className="inline-flex items-center gap-2">
        <span className="text-muted-foreground">${prior.toLocaleString()}</span>
        <span className="text-muted-foreground">&rarr;</span>
        <span className="font-medium">${current.toLocaleString()}</span>
        <span className={`inline-flex items-center gap-0.5 text-xs ${colorClass}`}>
          {isPositive ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
          {isPositive ? '+' : ''}${Math.abs(change).toLocaleString()}
          {showPercent && ` (${percentChange > 0 ? '+' : ''}${percentChange.toFixed(1)}%)`}
        </span>
      </span>
    );
  }

  return null;
}

interface SummaryBadgeProps {
  label: string;
  value: number;
  change: number;
  showPercent?: boolean;
}

/**
 * Summary badge with change indicator
 */
export function SummaryBadge({ label, value, change, showPercent = false }: SummaryBadgeProps) {
  const isPositive = change > 0;
  const isNegative = change < 0;
  const isUnchanged = Math.abs(change) < 0.01;

  const bgColor = isUnchanged
    ? 'bg-gray-100 dark:bg-gray-800'
    : isPositive
    ? 'bg-green-100 dark:bg-green-900/30'
    : 'bg-red-100 dark:bg-red-900/30';

  const textColor = isUnchanged
    ? 'text-gray-600 dark:text-gray-400'
    : isPositive
    ? 'text-green-700 dark:text-green-400'
    : 'text-red-700 dark:text-red-400';

  return (
    <div className={`rounded-lg px-4 py-3 ${bgColor}`}>
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      <div className="flex items-center gap-2">
        <span className="text-lg font-semibold text-foreground">
          ${value.toLocaleString()}
        </span>
        {!isUnchanged && (
          <span className={`inline-flex items-center gap-0.5 text-sm font-medium ${textColor}`}>
            {isPositive ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />}
            {isPositive ? '+' : ''}${Math.abs(change).toLocaleString()}
            {showPercent && change !== 0 && value !== 0 && (
              <span className="text-xs">
                ({((change / (value - change)) * 100).toFixed(1)}%)
              </span>
            )}
          </span>
        )}
      </div>
    </div>
  );
}
