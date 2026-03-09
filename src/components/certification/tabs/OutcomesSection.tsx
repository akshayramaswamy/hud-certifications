import { ExternalLink, Info } from "lucide-react";
import { garciaHouseholdData } from "@/data/forms/form-types";

// Helper function to format currency
const formatCurrency = (value: number): string => {
  const absValue = Math.abs(value);
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(absValue);
  return value < 0 ? `-${formatted}` : formatted;
};

// Section header component
const SectionHeader = ({ title }: { title: string }) => (
  <div className="font-semibold text-sm text-foreground mb-3">{title}</div>
);

// Line item component for consistent row formatting
interface LineItemProps {
  label: string;
  value: string;
  highlight?: boolean;
  showIndicator?: boolean;
}

const LineItem = ({ label, value, highlight, showIndicator }: LineItemProps) => (
  <div className={`flex justify-between items-center py-1 ${highlight ? "text-red-600" : ""}`}>
    <span className={highlight ? "font-medium" : "text-muted-foreground"}>
      {label}
    </span>
    <div className="flex items-center gap-2">
      <span className={`font-medium ${highlight ? "" : ""}`}>
        {value}
      </span>
      {showIndicator && (
        <span className="inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
      )}
    </div>
  </div>
);

const ImpactSummary = () => {
  const data = garciaHouseholdData;

  // Calculate values
  const currentTenantRent = data.tenantRent;
  const priorUtilityAllowance = data.priorUtilityAllowance ?? 0;
  const newUtilityAllowance = data.newUtilityAllowance ?? 0;
  const maxGrossRent = data.maxGrossRent ?? 0;
  const maxTenantRent = data.maxTenantRent ?? 0;
  const rentChange = data.projectedRentChange ?? 0;

  // Current gross rent
  const currentGrossRent = currentTenantRent + priorUtilityAllowance;

  // Proposed gross rent (at cap)
  const proposedGrossRent = maxTenantRent + newUtilityAllowance;

  return (
    <div className="space-y-4">
      {/* Info banner explaining Section 8 PBRA compliance context */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
        <div className="flex gap-3">
          <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-blue-800">
            Upon approving this recertification, the following rent adjustments
            are recommended to maintain Section 8 PBRA compliance due to updated utility allowances (HUD 4350.3 §7-7).
          </p>
        </div>
      </div>

      <div className="rounded-lg border bg-card">
        {/* Section 1: Current (Today) */}
        <div className="p-4">
          <SectionHeader title="Current (Today)" />
          <div className="space-y-1 text-sm">
            <LineItem
              label="Tenant Rent"
              value={formatCurrency(currentTenantRent)}
            />
            <LineItem
              label="Utility Allowance"
              value={formatCurrency(priorUtilityAllowance)}
            />
            <LineItem
              label="Gross Rent"
              value={formatCurrency(currentGrossRent)}
            />
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Section 2: Proposed */}
        <div className="p-4">
          <SectionHeader title={`Proposed (Effective ${data.effectiveDate})`} />
          <div className="space-y-1 text-sm">
            <LineItem
              label="Tenant Rent"
              value={formatCurrency(maxTenantRent)}
            />
            <LineItem
              label="Utility Allowance"
              value={formatCurrency(newUtilityAllowance)}
            />
            <LineItem
              label="Gross Rent"
              value={`${formatCurrency(proposedGrossRent)} (at cap)`}
            />
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Section 3: Net Change */}
        <div className="p-4">
          <SectionHeader title="Net Change" />
          <div className="space-y-1 text-sm">
            <LineItem
              label="Tenant Rent Change"
              value={formatCurrency(rentChange)}
              highlight={true}
              showIndicator={true}
            />
            <div className="text-xs text-muted-foreground mt-2">
              Reason: Utility allowance increase
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Link to lease details */}
        <div className="p-4">
          <a
            href="https://app.meetelise.com/lease-details-new?lease_uuid=295da4da-b68a-4b83-a0e0-54d7452d84fd&tab=overview"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-primary hover:underline inline-flex items-center gap-1"
          >
            View Full Lease Details
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
};

// Export with the original name for backward compatibility, but use ImpactSummary internally
const OutcomesSection = ImpactSummary;

export default OutcomesSection;
