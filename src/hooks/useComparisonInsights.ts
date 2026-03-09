// useComparisonInsights Hook
// Analyzes ComparisonResult and generates human-readable change insights
// with prioritized action items

import { useMemo } from 'react';
import { ComparisonResult } from './useCertificationComparison';

export type ActionPriority = 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';

export interface ActionItem {
  id: string;
  priority: ActionPriority;
  title: string;
  description: string;
  category: 'income' | 'household' | 'assets' | 'rent';
}

export interface ChangeInsight {
  id: string;
  type: 'positive' | 'negative' | 'neutral' | 'info';
  title: string;
  description: string;
  category: 'income' | 'household' | 'assets' | 'rent';
}

export interface ComparisonInsights {
  actionItems: ActionItem[];
  insights: ChangeInsight[];
  summary: {
    totalChanges: number;
    actionsRequired: number;
    highPriority: number;
  };
}

/**
 * Hook that analyzes comparison results and generates actionable insights
 */
export function useComparisonInsights(comparison: ComparisonResult | null): ComparisonInsights {
  return useMemo(() => {
    if (!comparison) {
      return {
        actionItems: [],
        insights: [],
        summary: { totalChanges: 0, actionsRequired: 0, highPriority: 0 },
      };
    }

    const actionItems: ActionItem[] = [];
    const insights: ChangeInsight[] = [];

    // Process household changes
    processHouseholdChanges(comparison, actionItems, insights);

    // Process income changes
    processIncomeChanges(comparison, actionItems, insights);

    // Process asset changes
    processAssetChanges(comparison, actionItems, insights);

    // Process rent changes
    processRentChanges(comparison, insights);

    // Calculate summary
    const totalChanges =
      comparison.householdChanges.added.length +
      comparison.householdChanges.removed.length +
      comparison.incomeChanges.added.length +
      comparison.incomeChanges.removed.length +
      comparison.incomeChanges.changed.length +
      comparison.assetChanges.added.length +
      comparison.assetChanges.removed.length +
      comparison.assetChanges.changed.length;

    const actionsRequired = actionItems.length;
    const highPriority = actionItems.filter(a => a.priority === 'HIGH').length;

    return {
      actionItems,
      insights,
      summary: { totalChanges, actionsRequired, highPriority },
    };
  }, [comparison]);
}

function processHouseholdChanges(
  comparison: ComparisonResult,
  actionItems: ActionItem[],
  insights: ChangeInsight[]
) {
  // New household members
  for (const member of comparison.householdChanges.added) {
    insights.push({
      id: `household-added-${member.name}`,
      type: 'neutral',
      title: `New household member: ${member.name}`,
      description: `Added as ${member.currentRelationship || member.relationship}`,
      category: 'household',
    });

    actionItems.push({
      id: `verify-member-${member.name}`,
      priority: 'HIGH',
      title: 'Verify identity',
      description: `Verify identity documentation for new member ${member.name}`,
      category: 'household',
    });
  }

  // Removed household members
  for (const member of comparison.householdChanges.removed) {
    insights.push({
      id: `household-removed-${member.name}`,
      type: 'negative',
      title: `Member removed: ${member.name}`,
      description: `Previously ${member.priorRelationship || member.relationship}`,
      category: 'household',
    });

    actionItems.push({
      id: `confirm-removal-${member.name}`,
      priority: 'MEDIUM',
      title: 'Confirm departure',
      description: `Verify ${member.name} is no longer in household`,
      category: 'household',
    });
  }
}

function processIncomeChanges(
  comparison: ComparisonResult,
  actionItems: ActionItem[],
  insights: ChangeInsight[]
) {
  // New income sources
  for (const income of comparison.incomeChanges.added) {
    insights.push({
      id: `income-added-${income.memberId}-${income.source}`,
      type: 'positive',
      title: `New ${income.type.toLowerCase()}: ${income.memberName} at ${income.source}`,
      description: `Annual income: $${income.currentAmount?.toLocaleString() || 0}`,
      category: 'income',
    });

    actionItems.push({
      id: `verify-income-${income.memberId}-${income.source}`,
      priority: 'HIGH',
      title: 'Verify new income',
      description: `Verify ${income.memberName}'s income from ${income.source} with paystubs or VOE`,
      category: 'income',
    });
  }

  // Changed income (increase >10%)
  for (const income of comparison.incomeChanges.changed) {
    const percentChange = income.percentChange || 0;
    const isSignificantIncrease = percentChange > 10;
    const isSignificantDecrease = percentChange < -10;

    if (isSignificantIncrease) {
      insights.push({
        id: `income-increased-${income.memberId}-${income.source}`,
        type: 'positive',
        title: `Income increased ${percentChange.toFixed(0)}%`,
        description: `${income.memberName}'s ${income.type.toLowerCase()} at ${income.source} increased from $${income.priorAmount?.toLocaleString()} to $${income.currentAmount?.toLocaleString()}`,
        category: 'income',
      });

      actionItems.push({
        id: `verify-increase-${income.memberId}-${income.source}`,
        priority: 'MEDIUM',
        title: 'Verify income increase',
        description: `Verify ${income.memberName}'s increased income with recent paystub`,
        category: 'income',
      });
    } else if (isSignificantDecrease) {
      insights.push({
        id: `income-decreased-${income.memberId}-${income.source}`,
        type: 'negative',
        title: `Income decreased ${Math.abs(percentChange).toFixed(0)}%`,
        description: `${income.memberName}'s ${income.type.toLowerCase()} at ${income.source} decreased from $${income.priorAmount?.toLocaleString()} to $${income.currentAmount?.toLocaleString()}`,
        category: 'income',
      });
    } else {
      insights.push({
        id: `income-changed-${income.memberId}-${income.source}`,
        type: 'neutral',
        title: `Income adjusted`,
        description: `${income.memberName}'s ${income.type.toLowerCase()} changed by ${percentChange > 0 ? '+' : ''}${percentChange.toFixed(1)}%`,
        category: 'income',
      });
    }
  }

  // Removed income
  for (const income of comparison.incomeChanges.removed) {
    insights.push({
      id: `income-removed-${income.memberId}-${income.source}`,
      type: 'negative',
      title: `Income ended: ${income.memberName} at ${income.source}`,
      description: `Previous annual income: $${income.priorAmount?.toLocaleString() || 0}`,
      category: 'income',
    });

    actionItems.push({
      id: `confirm-income-end-${income.memberId}-${income.source}`,
      priority: 'MEDIUM',
      title: 'Confirm income termination',
      description: `Verify ${income.memberName} is no longer receiving income from ${income.source}`,
      category: 'income',
    });
  }
}

function processAssetChanges(
  comparison: ComparisonResult,
  actionItems: ActionItem[],
  insights: ChangeInsight[]
) {
  const ASSET_THRESHOLD = 5000;

  // Check if assets crossed $5k threshold
  const priorTotal = comparison.totalAssetChange.prior;
  const currentTotal = comparison.totalAssetChange.current;
  const crossedThreshold =
    (priorTotal < ASSET_THRESHOLD && currentTotal >= ASSET_THRESHOLD) ||
    (priorTotal >= ASSET_THRESHOLD && currentTotal < ASSET_THRESHOLD);

  if (currentTotal < ASSET_THRESHOLD && priorTotal < ASSET_THRESHOLD) {
    // Assets under $5k - no action needed
    insights.push({
      id: 'assets-under-threshold',
      type: 'info',
      title: 'Assets under $5,000',
      description: 'Total assets remain below verification threshold',
      category: 'assets',
    });
  } else if (crossedThreshold && currentTotal >= ASSET_THRESHOLD) {
    insights.push({
      id: 'assets-crossed-threshold',
      type: 'neutral',
      title: 'Assets now exceed $5,000',
      description: `Total assets increased from $${priorTotal.toLocaleString()} to $${currentTotal.toLocaleString()}`,
      category: 'assets',
    });

    actionItems.push({
      id: 'verify-assets-threshold',
      priority: 'MEDIUM',
      title: 'Request asset statements',
      description: 'Assets exceed $5,000 threshold - verify with bank statements',
      category: 'assets',
    });
  }

  // New assets
  for (const asset of comparison.assetChanges.added) {
    insights.push({
      id: `asset-added-${asset.memberId}-${asset.institution}`,
      type: 'neutral',
      title: `New asset: ${asset.type}`,
      description: `${asset.memberName} - ${asset.institution}: $${asset.currentValue?.toLocaleString() || 0}`,
      category: 'assets',
    });
  }

  // Removed assets
  for (const asset of comparison.assetChanges.removed) {
    insights.push({
      id: `asset-removed-${asset.memberId}-${asset.institution}`,
      type: 'neutral',
      title: `Asset closed: ${asset.type}`,
      description: `${asset.memberName} - ${asset.institution}`,
      category: 'assets',
    });
  }
}

function processRentChanges(
  comparison: ComparisonResult,
  insights: ChangeInsight[]
) {
  const rentChange = comparison.rentChanges.find(r => r.field === 'Tenant Rent');
  if (rentChange && Math.abs(rentChange.change) > 0.01) {
    insights.push({
      id: 'rent-changed',
      type: rentChange.change > 0 ? 'negative' : 'positive',
      title: `Rent ${rentChange.change > 0 ? 'increased' : 'decreased'}`,
      description: `From $${rentChange.priorValue.toLocaleString()} to $${rentChange.currentValue.toLocaleString()} (${rentChange.change > 0 ? '+' : ''}$${rentChange.change.toLocaleString()}/mo)`,
      category: 'rent',
    });
  }
}

export default useComparisonInsights;
