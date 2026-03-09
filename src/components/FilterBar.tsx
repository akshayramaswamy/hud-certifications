import { ChevronDown, Search, Calendar } from "lucide-react";

interface FilterSelectProps {
  label: string;
  width?: string;
}

const FilterSelect = ({ label, width = "w-[160px]" }: FilterSelectProps) => (
  <div className={`flex h-[30px] ${width} items-center justify-between rounded border border-[#eaeaed] bg-white`}>
    <div className="flex items-center px-2.5">
      <span className="text-xs text-[#3a3a3b]">{label}</span>
    </div>
    <div className="flex h-[30px] items-center px-2">
      <ChevronDown className="h-4 w-4 text-[#838385]" strokeWidth={1.5} />
    </div>
  </div>
);

const FilterBar = () => {
  return (
    <div className="flex flex-wrap items-center gap-2 bg-white px-5 py-3 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.1),0px_1px_2px_0px_rgba(0,0,0,0.06)]">
      {/* Organizational filters */}
      <FilterSelect label="Organization" />
      <FilterSelect label="Community" />

      {/* Cert type filter — updated to PBRA types */}
      <FilterSelect label="Cert Type" width="w-[185px]" />
      {/*
        Options:
          Move-In Certification
          Annual Recertification
          Interim Recertification
          Move-Out/Termination
          Gross Rent Change
      */}

      {/* Certification status filter */}
      <FilterSelect label="Status" />
      {/*
        Options:
          Not Started
          Certification Started
          Submitted
          Approved
          Needs Correction
          TRACS Pending
          TRACS Accepted
          TRACS Error
      */}

      {/* TRACS Status filter — new */}
      <FilterSelect label="TRACS Status" width="w-[155px]" />
      {/*
        Options:
          Not Submitted
          Pending
          Accepted
          Error
          Resubmitted
      */}

      {/* EIV Status filter — new */}
      <FilterSelect label="EIV Status" width="w-[145px]" />
      {/*
        Options:
          Not Started
          Report Pulled
          Reviewed
          Discrepancies Resolved
      */}

      {/* Date range filter */}
      <div className="flex h-[30px] w-[180px] items-center justify-between rounded border border-[#eaeaed] bg-white">
        <div className="flex items-center px-2.5">
          <span className="text-xs text-[#838385]">Date Range</span>
        </div>
        <div className="flex h-[30px] items-center px-2">
          <Calendar className="h-4 w-4 text-[#838385]" strokeWidth={1.5} />
        </div>
      </div>

      {/* Search bar */}
      <div className="flex h-[30px] w-[200px] items-center rounded border border-[#eaeaed] bg-white">
        <div className="flex h-[30px] items-center px-2">
          <Search className="h-4 w-4 text-[#838385]" strokeWidth={1.5} />
        </div>
        <div className="flex items-center">
          <span className="text-xs text-[#d3d3d5]">Search tenants, units…</span>
        </div>
      </div>
    </div>
  );
};

export default FilterBar;
