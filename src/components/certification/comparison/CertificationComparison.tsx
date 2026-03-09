// CertificationComparison Component
// Main comparison view showing differences between prior and current certification

import { useState } from 'react';
import { X, Users, Wallet, CreditCard, Home, ArrowRightLeft } from 'lucide-react';
import { useCertificationComparison } from '@/hooks/useCertificationComparison';
import { allPriorRecertifications } from '@/data/forms/prior-years-data';
import { ComparisonSection, ComparisonTable, ComparisonRow, NoChangesMessage } from './ComparisonSection';
import { DiffHighlight, AmountChange, SummaryBadge } from './DiffHighlight';

interface CertificationComparisonProps {
  selectedRecertId: string | null;
  onClose: () => void;
  onSelectRecert?: (id: string) => void;
}

/**
 * Main comparison component
 * Shows detailed diff between a prior certification and current
 */
export function CertificationComparison({
  selectedRecertId,
  onClose,
  onSelectRecert,
}: CertificationComparisonProps) {
  const { comparison, priorData, currentData } = useCertificationComparison(selectedRecertId);

  if (!comparison || !priorData) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Select a prior certification to compare
      </div>
    );
  }

  const priorRecert = allPriorRecertifications.find(r => r.id === selectedRecertId);
  const priorYear = priorRecert?.year || 'Prior';

  // Count changes for summary
  const householdChangeCount =
    comparison.householdChanges.added.length +
    comparison.householdChanges.removed.length;
  const incomeChangeCount =
    comparison.incomeChanges.added.length +
    comparison.incomeChanges.removed.length +
    comparison.incomeChanges.changed.length;
  const assetChangeCount =
    comparison.assetChanges.added.length +
    comparison.assetChanges.removed.length +
    comparison.assetChanges.changed.length;

  return (
    <div className="rounded-lg border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-3">
        <div className="flex items-center gap-3">
          <ArrowRightLeft className="h-5 w-5 text-primary" />
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Certification Comparison
            </h3>
            <p className="text-xs text-muted-foreground">
              {priorYear} vs Current (2025)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Year selector */}
          <select
            value={selectedRecertId || ''}
            onChange={(e) => onSelectRecert?.(e.target.value)}
            className="rounded border border-border bg-background px-2 py-1 text-xs"
          >
            {allPriorRecertifications.map((r) => (
              <option key={r.id} value={r.id}>
                {r.year} - {r.type}
              </option>
            ))}
          </select>
          <button
            onClick={onClose}
            className="flex h-6 w-6 items-center justify-center rounded hover:bg-muted"
          >
            <X className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 p-4 border-b border-border">
        <SummaryBadge
          label="Total Annual Income"
          value={comparison.totalIncomeChange.current}
          change={comparison.totalIncomeChange.change}
          showPercent
        />
        <SummaryBadge
          label="Total Assets"
          value={comparison.totalAssetChange.current}
          change={comparison.totalAssetChange.change}
        />
        <SummaryBadge
          label="Monthly Rent"
          value={currentData.tenantRent}
          change={currentData.tenantRent - priorData.tenantRent}
        />
      </div>

      {/* Simple Review Summary */}
      {(incomeChangeCount > 0 || assetChangeCount > 0 || householdChangeCount > 0) && (
        <div className="px-4 py-2 border-b border-border bg-muted/20">
          <p className="text-xs text-muted-foreground">
            <span className="font-medium text-foreground">Review items:</span>{' '}
            {[
              ...comparison.incomeChanges.added.map(inc => `New employment (${inc.memberName} - ${inc.source}, VOE ${inc.memberName === 'Maria Garcia' && inc.source === 'Target' ? 'pending' : 'received'})`),
              ...comparison.incomeChanges.removed.map(inc => `Income ended (${inc.memberName} - ${inc.source})`),
              comparison.totalAssetChange.current < 5000 && assetChangeCount > 0 ? 'Asset change (under $5k, no action)' : null,
              comparison.totalAssetChange.current >= 5000 && assetChangeCount > 0 ? 'Asset change (verify with statements)' : null,
              ...comparison.householdChanges.added.map(m => `New member (${m.name})`),
              ...comparison.householdChanges.removed.map(m => `Member removed (${m.name})`),
            ].filter(Boolean).join(' | ')}
          </p>
        </div>
      )}

      {/* Comparison Sections */}
      <div className="p-4 space-y-3 max-h-[500px] overflow-y-auto">
        {/* Household Composition */}
        <ComparisonSection
          title="Household Composition"
          icon={<Users className="h-4 w-4" />}
          summary={`${currentData.members.length} members`}
          badge={
            householdChangeCount > 0 && (
              <DiffHighlight changeType="changed" showIcon={false}>
                {householdChangeCount} change{householdChangeCount > 1 ? 's' : ''}
              </DiffHighlight>
            )
          }
          defaultExpanded
        >
          {householdChangeCount === 0 && comparison.householdChanges.unchanged.length > 0 ? (
            <ComparisonTable headers={['Member', `${priorYear} Role`, 'Current Role', 'Change']}>
              {comparison.householdChanges.unchanged.map((m, idx) => (
                <ComparisonRow
                  key={idx}
                  changeType="unchanged"
                  cells={[
                    <span className="font-medium text-foreground">{m.name}</span>,
                    m.priorRelationship,
                    m.currentRelationship,
                    <DiffHighlight changeType="unchanged">No Change</DiffHighlight>,
                  ]}
                />
              ))}
            </ComparisonTable>
          ) : (
            <ComparisonTable headers={['Member', `${priorYear} Role`, 'Current Role', 'Change']}>
              {/* Added members */}
              {comparison.householdChanges.added.map((m, idx) => (
                <ComparisonRow
                  key={`added-${idx}`}
                  changeType="added"
                  cells={[
                    <span className="font-medium text-foreground">{m.name}</span>,
                    <span className="text-muted-foreground">-</span>,
                    m.currentRelationship,
                    <DiffHighlight changeType="added">Added</DiffHighlight>,
                  ]}
                />
              ))}
              {/* Removed members */}
              {comparison.householdChanges.removed.map((m, idx) => (
                <ComparisonRow
                  key={`removed-${idx}`}
                  changeType="removed"
                  cells={[
                    <span className="font-medium text-foreground line-through">{m.name}</span>,
                    m.priorRelationship,
                    <span className="text-muted-foreground">-</span>,
                    <DiffHighlight changeType="removed">Removed</DiffHighlight>,
                  ]}
                />
              ))}
              {/* Unchanged members */}
              {comparison.householdChanges.unchanged.map((m, idx) => (
                <ComparisonRow
                  key={`unchanged-${idx}`}
                  changeType="unchanged"
                  cells={[
                    <span className="font-medium text-foreground">{m.name}</span>,
                    m.priorRelationship,
                    m.currentRelationship,
                    <span className="text-muted-foreground">-</span>,
                  ]}
                />
              ))}
            </ComparisonTable>
          )}
        </ComparisonSection>

        {/* Income Sources */}
        <ComparisonSection
          title="Income Sources"
          icon={<Wallet className="h-4 w-4" />}
          summary={
            <span className={comparison.totalIncomeChange.change >= 0 ? 'text-green-600' : 'text-red-600'}>
              {comparison.totalIncomeChange.change >= 0 ? '+' : ''}
              ${comparison.totalIncomeChange.change.toLocaleString()}/yr
            </span>
          }
          badge={
            incomeChangeCount > 0 && (
              <DiffHighlight changeType="changed" showIcon={false}>
                {incomeChangeCount} change{incomeChangeCount > 1 ? 's' : ''}
              </DiffHighlight>
            )
          }
          defaultExpanded
        >
          <ComparisonTable headers={['Source', 'Member', `${priorYear}`, 'Current', 'Change']}>
            {/* Added income */}
            {comparison.incomeChanges.added.map((inc, idx) => (
              <ComparisonRow
                key={`added-${idx}`}
                changeType="added"
                cells={[
                  <div>
                    <span className="font-medium text-foreground">{inc.type}</span>
                    <span className="text-xs text-muted-foreground block">{inc.source}</span>
                  </div>,
                  inc.memberName,
                  <span className="text-muted-foreground">-</span>,
                  <span className="font-medium">${inc.currentAmount?.toLocaleString()}</span>,
                  <DiffHighlight changeType="added">
                    +${inc.currentAmount?.toLocaleString()}
                  </DiffHighlight>,
                ]}
              />
            ))}
            {/* Changed income */}
            {comparison.incomeChanges.changed.map((inc, idx) => (
              <ComparisonRow
                key={`changed-${idx}`}
                changeType="changed"
                cells={[
                  <div>
                    <span className="font-medium text-foreground">{inc.type}</span>
                    <span className="text-xs text-muted-foreground block">{inc.source}</span>
                  </div>,
                  inc.memberName,
                  <span className="text-muted-foreground">${inc.priorAmount?.toLocaleString()}</span>,
                  <span className="font-medium">${inc.currentAmount?.toLocaleString()}</span>,
                  <DiffHighlight changeType="changed">
                    {(inc.amountChange || 0) >= 0 ? '+' : ''}${(inc.amountChange || 0).toLocaleString()}
                    <span className="text-xs ml-1">
                      ({(inc.percentChange || 0) >= 0 ? '+' : ''}{(inc.percentChange || 0).toFixed(1)}%)
                    </span>
                  </DiffHighlight>,
                ]}
              />
            ))}
            {/* Removed income */}
            {comparison.incomeChanges.removed.map((inc, idx) => (
              <ComparisonRow
                key={`removed-${idx}`}
                changeType="removed"
                cells={[
                  <div>
                    <span className="font-medium text-foreground line-through">{inc.type}</span>
                    <span className="text-xs text-muted-foreground block">{inc.source}</span>
                  </div>,
                  inc.memberName,
                  <span className="text-muted-foreground line-through">${inc.priorAmount?.toLocaleString()}</span>,
                  <span className="text-muted-foreground">-</span>,
                  <DiffHighlight changeType="removed">
                    -${inc.priorAmount?.toLocaleString()}
                  </DiffHighlight>,
                ]}
              />
            ))}
            {/* Unchanged income */}
            {comparison.incomeChanges.unchanged.map((inc, idx) => (
              <ComparisonRow
                key={`unchanged-${idx}`}
                changeType="unchanged"
                cells={[
                  <div>
                    <span className="font-medium text-foreground">{inc.type}</span>
                    <span className="text-xs text-muted-foreground block">{inc.source}</span>
                  </div>,
                  inc.memberName,
                  <span className="text-muted-foreground">${inc.priorAmount?.toLocaleString()}</span>,
                  <span className="font-medium">${inc.currentAmount?.toLocaleString()}</span>,
                  <span className="text-muted-foreground">-</span>,
                ]}
              />
            ))}
          </ComparisonTable>
        </ComparisonSection>

        {/* Assets */}
        <ComparisonSection
          title="Assets"
          icon={<CreditCard className="h-4 w-4" />}
          summary={
            currentData.totalAssetValue < 5000
              ? '(Under $5,000)'
              : `$${currentData.totalAssetValue.toLocaleString()}`
          }
          badge={
            assetChangeCount > 0 && (
              <DiffHighlight changeType="changed" showIcon={false}>
                {assetChangeCount} change{assetChangeCount > 1 ? 's' : ''}
              </DiffHighlight>
            )
          }
        >
          {assetChangeCount === 0 && comparison.assetChanges.unchanged.length === 0 ? (
            <NoChangesMessage message="No assets reported in either certification" />
          ) : (
            <ComparisonTable headers={['Asset', 'Member', `${priorYear}`, 'Current', 'Change']}>
              {/* Added assets */}
              {comparison.assetChanges.added.map((a, idx) => (
                <ComparisonRow
                  key={`added-${idx}`}
                  changeType="added"
                  cells={[
                    <div>
                      <span className="font-medium text-foreground">{a.type}</span>
                      <span className="text-xs text-muted-foreground block">{a.institution}</span>
                    </div>,
                    a.memberName,
                    <span className="text-muted-foreground">-</span>,
                    <span className="font-medium">${a.currentValue?.toLocaleString()}</span>,
                    <DiffHighlight changeType="added">New</DiffHighlight>,
                  ]}
                />
              ))}
              {/* Changed assets */}
              {comparison.assetChanges.changed.map((a, idx) => (
                <ComparisonRow
                  key={`changed-${idx}`}
                  changeType="changed"
                  cells={[
                    <div>
                      <span className="font-medium text-foreground">{a.type}</span>
                      <span className="text-xs text-muted-foreground block">{a.institution}</span>
                    </div>,
                    a.memberName,
                    <span className="text-muted-foreground">${a.priorValue?.toLocaleString()}</span>,
                    <span className="font-medium">${a.currentValue?.toLocaleString()}</span>,
                    <DiffHighlight changeType="changed">
                      {(a.valueChange || 0) >= 0 ? '+' : ''}${(a.valueChange || 0).toLocaleString()}
                    </DiffHighlight>,
                  ]}
                />
              ))}
              {/* Removed assets */}
              {comparison.assetChanges.removed.map((a, idx) => (
                <ComparisonRow
                  key={`removed-${idx}`}
                  changeType="removed"
                  cells={[
                    <div>
                      <span className="font-medium text-foreground line-through">{a.type}</span>
                      <span className="text-xs text-muted-foreground block">{a.institution}</span>
                    </div>,
                    a.memberName,
                    <span className="text-muted-foreground line-through">${a.priorValue?.toLocaleString()}</span>,
                    <span className="text-muted-foreground">-</span>,
                    <DiffHighlight changeType="removed">Removed</DiffHighlight>,
                  ]}
                />
              ))}
              {/* Unchanged assets */}
              {comparison.assetChanges.unchanged.map((a, idx) => (
                <ComparisonRow
                  key={`unchanged-${idx}`}
                  changeType="unchanged"
                  cells={[
                    <div>
                      <span className="font-medium text-foreground">{a.type}</span>
                      <span className="text-xs text-muted-foreground block">{a.institution}</span>
                    </div>,
                    a.memberName,
                    <span className="text-muted-foreground">${a.priorValue?.toLocaleString()}</span>,
                    <span className="font-medium">${a.currentValue?.toLocaleString()}</span>,
                    <span className="text-muted-foreground">-</span>,
                  ]}
                />
              ))}
            </ComparisonTable>
          )}
        </ComparisonSection>

        {/* Rent Details */}
        <ComparisonSection
          title="Rent Details"
          icon={<Home className="h-4 w-4" />}
          summary={`Unit ${currentData.unitNumber}`}
        >
          <ComparisonTable headers={['Item', `${priorYear}`, 'Current', 'Change']}>
            {comparison.rentChanges.map((rent, idx) => (
              <ComparisonRow
                key={idx}
                changeType={Math.abs(rent.change) > 0.01 ? 'changed' : 'unchanged'}
                cells={[
                  <span className="font-medium text-foreground">{rent.field}</span>,
                  <span className="text-muted-foreground">${rent.priorValue.toLocaleString()}</span>,
                  <span className="font-medium">${rent.currentValue.toLocaleString()}</span>,
                  Math.abs(rent.change) > 0.01 ? (
                    <DiffHighlight changeType="changed">
                      {rent.change >= 0 ? '+' : ''}${rent.change.toLocaleString()}
                    </DiffHighlight>
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  ),
                ]}
              />
            ))}
          </ComparisonTable>
        </ComparisonSection>
      </div>
    </div>
  );
}

export default CertificationComparison;
