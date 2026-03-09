// useCertificationComparison Hook
// Compares prior recertification data with current certification
// Identifies changes in household, income, assets, and rent

import { useMemo } from 'react';
import { HouseholdData, HouseholdMember, IncomeSource, Asset } from '@/data/forms/form-types';
import { garciaHouseholdData } from '@/data/forms/form-types';
import { allPriorRecertifications } from '@/data/forms/prior-years-data';

// Change types for diff highlighting
export type ChangeType = 'added' | 'removed' | 'changed' | 'unchanged';

// Member comparison
export interface MemberChange {
  name: string;
  relationship: string;
  priorRelationship?: string;
  currentRelationship?: string;
  dob: string;
  changeType: ChangeType;
}

// Income source comparison
export interface IncomeChange {
  memberId: string;
  memberName: string;
  type: string;
  source: string;
  priorAmount?: number;
  currentAmount?: number;
  amountChange?: number;
  percentChange?: number;
  changeType: ChangeType;
}

// Asset comparison
export interface AssetChange {
  memberId: string;
  memberName: string;
  type: string;
  institution: string;
  priorValue?: number;
  currentValue?: number;
  valueChange?: number;
  changeType: ChangeType;
}

// Rent comparison
export interface RentChange {
  field: string;
  priorValue: number;
  currentValue: number;
  change: number;
}

// Full comparison result
export interface ComparisonResult {
  priorYear: number;
  priorEffectiveDate: string;
  currentEffectiveDate: string;
  householdChanges: {
    added: MemberChange[];
    removed: MemberChange[];
    unchanged: MemberChange[];
  };
  incomeChanges: {
    added: IncomeChange[];
    removed: IncomeChange[];
    changed: IncomeChange[];
    unchanged: IncomeChange[];
  };
  assetChanges: {
    added: AssetChange[];
    removed: AssetChange[];
    changed: AssetChange[];
    unchanged: AssetChange[];
  };
  rentChanges: RentChange[];
  totalIncomeChange: {
    prior: number;
    current: number;
    change: number;
    changePercent: number;
  };
  totalAssetChange: {
    prior: number;
    current: number;
    change: number;
  };
}

/**
 * Create a unique key for income source comparison
 */
function getIncomeKey(income: IncomeSource): string {
  return `${income.memberId}-${income.type}-${income.source}`;
}

/**
 * Create a unique key for asset comparison
 */
function getAssetKey(asset: Asset): string {
  return `${asset.memberId}-${asset.type}-${asset.institution}`;
}

/**
 * Compare two household datasets and identify changes
 */
export function compareCertifications(
  prior: HouseholdData,
  current: HouseholdData
): ComparisonResult {
  // Compare household members
  const householdChanges = compareHouseholdMembers(prior.members, current.members);

  // Compare income sources
  const incomeChanges = compareIncomeSources(prior.incomeSources, current.incomeSources);

  // Compare assets
  const assetChanges = compareAssets(prior.assets, current.assets);

  // Compare rent
  const rentChanges: RentChange[] = [
    {
      field: 'Tenant Rent',
      priorValue: prior.tenantRent,
      currentValue: current.tenantRent,
      change: current.tenantRent - prior.tenantRent,
    },
    {
      field: 'Utility Allowance',
      priorValue: prior.utilityAllowance,
      currentValue: current.utilityAllowance,
      change: current.utilityAllowance - prior.utilityAllowance,
    },
    {
      field: 'Total Tenant Payment',
      priorValue: prior.totalTenantPayment,
      currentValue: current.totalTenantPayment,
      change: current.totalTenantPayment - prior.totalTenantPayment,
    },
  ];

  // Calculate total income change
  const totalIncomeChange = {
    prior: prior.totalAnnualIncome,
    current: current.totalAnnualIncome,
    change: current.totalAnnualIncome - prior.totalAnnualIncome,
    changePercent: prior.totalAnnualIncome > 0
      ? ((current.totalAnnualIncome - prior.totalAnnualIncome) / prior.totalAnnualIncome) * 100
      : 0,
  };

  // Calculate total asset change
  const totalAssetChange = {
    prior: prior.totalAssetValue,
    current: current.totalAssetValue,
    change: current.totalAssetValue - prior.totalAssetValue,
  };

  return {
    priorYear: parseInt(prior.effectiveDate.split(',')[1]?.trim() || '0'),
    priorEffectiveDate: prior.effectiveDate,
    currentEffectiveDate: current.effectiveDate,
    householdChanges,
    incomeChanges,
    assetChanges,
    rentChanges,
    totalIncomeChange,
    totalAssetChange,
  };
}

/**
 * Compare household members between two certifications
 */
function compareHouseholdMembers(
  prior: HouseholdMember[],
  current: HouseholdMember[]
): { added: MemberChange[]; removed: MemberChange[]; unchanged: MemberChange[] } {
  const priorNames = new Set(prior.map(m => m.name));
  const currentNames = new Set(current.map(m => m.name));

  const added: MemberChange[] = current
    .filter(m => !priorNames.has(m.name))
    .map(m => ({
      name: m.name,
      relationship: m.role === 'Head' ? 'Head' : m.relationship || m.role,
      currentRelationship: m.role === 'Head' ? 'Head' : m.relationship || m.role,
      dob: m.dateOfBirth,
      changeType: 'added' as ChangeType,
    }));

  const removed: MemberChange[] = prior
    .filter(m => !currentNames.has(m.name))
    .map(m => ({
      name: m.name,
      relationship: m.role === 'Head' ? 'Head' : m.relationship || m.role,
      priorRelationship: m.role === 'Head' ? 'Head' : m.relationship || m.role,
      dob: m.dateOfBirth,
      changeType: 'removed' as ChangeType,
    }));

  const unchanged: MemberChange[] = current
    .filter(m => priorNames.has(m.name))
    .map(m => {
      const priorMember = prior.find(p => p.name === m.name);
      return {
        name: m.name,
        relationship: m.role === 'Head' ? 'Head' : m.relationship || m.role,
        priorRelationship: priorMember?.role === 'Head' ? 'Head' : priorMember?.relationship || priorMember?.role,
        currentRelationship: m.role === 'Head' ? 'Head' : m.relationship || m.role,
        dob: m.dateOfBirth,
        changeType: 'unchanged' as ChangeType,
      };
    });

  return { added, removed, unchanged };
}

/**
 * Compare income sources between two certifications
 */
function compareIncomeSources(
  prior: IncomeSource[],
  current: IncomeSource[]
): { added: IncomeChange[]; removed: IncomeChange[]; changed: IncomeChange[]; unchanged: IncomeChange[] } {
  const priorMap = new Map(prior.map(i => [getIncomeKey(i), i]));
  const currentMap = new Map(current.map(i => [getIncomeKey(i), i]));

  const added: IncomeChange[] = [];
  const removed: IncomeChange[] = [];
  const changed: IncomeChange[] = [];
  const unchanged: IncomeChange[] = [];

  // Find added and changed income
  for (const [key, income] of currentMap.entries()) {
    const priorIncome = priorMap.get(key);

    if (!priorIncome) {
      // New income source
      added.push({
        memberId: income.memberId,
        memberName: income.memberName,
        type: formatIncomeType(income.type),
        source: income.source,
        currentAmount: income.annualAmount,
        changeType: 'added',
      });
    } else if (Math.abs(priorIncome.annualAmount - income.annualAmount) > 0.01) {
      // Amount changed
      const amountChange = income.annualAmount - priorIncome.annualAmount;
      const percentChange = priorIncome.annualAmount > 0
        ? (amountChange / priorIncome.annualAmount) * 100
        : 0;

      changed.push({
        memberId: income.memberId,
        memberName: income.memberName,
        type: formatIncomeType(income.type),
        source: income.source,
        priorAmount: priorIncome.annualAmount,
        currentAmount: income.annualAmount,
        amountChange,
        percentChange,
        changeType: 'changed',
      });
    } else {
      // Unchanged
      unchanged.push({
        memberId: income.memberId,
        memberName: income.memberName,
        type: formatIncomeType(income.type),
        source: income.source,
        priorAmount: priorIncome.annualAmount,
        currentAmount: income.annualAmount,
        changeType: 'unchanged',
      });
    }
  }

  // Find removed income
  for (const [key, income] of priorMap.entries()) {
    if (!currentMap.has(key)) {
      removed.push({
        memberId: income.memberId,
        memberName: income.memberName,
        type: formatIncomeType(income.type),
        source: income.source,
        priorAmount: income.annualAmount,
        changeType: 'removed',
      });
    }
  }

  return { added, removed, changed, unchanged };
}

/**
 * Compare assets between two certifications
 */
function compareAssets(
  prior: Asset[],
  current: Asset[]
): { added: AssetChange[]; removed: AssetChange[]; changed: AssetChange[]; unchanged: AssetChange[] } {
  const priorMap = new Map(prior.map(a => [getAssetKey(a), a]));
  const currentMap = new Map(current.map(a => [getAssetKey(a), a]));

  const added: AssetChange[] = [];
  const removed: AssetChange[] = [];
  const changed: AssetChange[] = [];
  const unchanged: AssetChange[] = [];

  // Find added and changed assets
  for (const [key, asset] of currentMap.entries()) {
    const priorAsset = priorMap.get(key);

    if (!priorAsset) {
      added.push({
        memberId: asset.memberId,
        memberName: asset.memberName,
        type: formatAssetType(asset.type),
        institution: asset.institution,
        currentValue: asset.currentValue,
        changeType: 'added',
      });
    } else if (Math.abs(priorAsset.currentValue - asset.currentValue) > 0.01) {
      changed.push({
        memberId: asset.memberId,
        memberName: asset.memberName,
        type: formatAssetType(asset.type),
        institution: asset.institution,
        priorValue: priorAsset.currentValue,
        currentValue: asset.currentValue,
        valueChange: asset.currentValue - priorAsset.currentValue,
        changeType: 'changed',
      });
    } else {
      unchanged.push({
        memberId: asset.memberId,
        memberName: asset.memberName,
        type: formatAssetType(asset.type),
        institution: asset.institution,
        priorValue: priorAsset.currentValue,
        currentValue: asset.currentValue,
        changeType: 'unchanged',
      });
    }
  }

  // Find removed assets
  for (const [key, asset] of priorMap.entries()) {
    if (!currentMap.has(key)) {
      removed.push({
        memberId: asset.memberId,
        memberName: asset.memberName,
        type: formatAssetType(asset.type),
        institution: asset.institution,
        priorValue: asset.currentValue,
        changeType: 'removed',
      });
    }
  }

  return { added, removed, changed, unchanged };
}

/**
 * Format income type for display
 */
function formatIncomeType(type: string): string {
  switch (type) {
    case 'employment': return 'Employment';
    case 'social-security': return 'Social Security';
    case 'child-support': return 'Child Support';
    case 'cash-gifts': return 'Cash Gifts';
    case 'pension': return 'Pension';
    default: return 'Other';
  }
}

/**
 * Format asset type for display
 */
function formatAssetType(type: string): string {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

/**
 * Hook to compare a prior recertification with current certification
 */
export function useCertificationComparison(priorRecertId: string | null) {
  const comparison = useMemo(() => {
    if (!priorRecertId) return null;

    const priorRecert = allPriorRecertifications.find(r => r.id === priorRecertId);
    if (!priorRecert) return null;

    return compareCertifications(priorRecert.householdData, garciaHouseholdData);
  }, [priorRecertId]);

  return {
    comparison,
    currentData: garciaHouseholdData,
    priorData: priorRecertId
      ? allPriorRecertifications.find(r => r.id === priorRecertId)?.householdData
      : null,
  };
}
