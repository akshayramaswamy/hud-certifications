import { ArrowDown, Info } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Certification, TRACSStatus } from "@/types/certification";
import { certifications } from "@/data/certifications";
import { CertificationStatusBadge } from "./certifications/CertificationStatusBadge";
import { TRACSStatusBadge } from "./certifications/TRACSStatusBadge";
import { TenantsCell } from "./certifications/TenantsCell";
import { ProgressIndicator } from "./certifications/ProgressIndicator";
import { ProgramsList } from "./certifications/ProgramBadge";

const sortedCertifications = [...certifications].sort((a, b) => {
  const dateA = new Date(a.certificationDueDate);
  const dateB = new Date(b.certificationDueDate);
  return dateA.getTime() - dateB.getTime();
});

function getDaysFromDue(dueDateStr: string): number {
  const due = new Date(dueDateStr);
  const now = new Date();
  const diffMs = Math.abs(due.getTime() - now.getTime());
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

function getCertTypeShort(type: string): string {
  if (type.includes("Annual")) return "Annual";
  if (type.includes("Move-In")) return "Move-In";
  if (type.includes("Move-Out")) return "Move-Out";
  if (type.includes("Interim")) return "Interim";
  if (type.includes("Gross Rent")) return "Gross Rent";
  return type;
}

function formatDollar(amount: number): string {
  return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

const CertificationsTable = () => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1600px] text-xs">
        <thead>
          <tr>
            <th className="w-[140px] whitespace-nowrap border-b border-[#eaeaed] bg-[#f5f5f7] px-3 py-3 text-left text-xs font-normal text-black">
              Building
            </th>
            <th className="w-[56px] whitespace-nowrap border-b border-[#eaeaed] bg-[#f5f5f7] px-3 py-3 text-left text-xs font-normal text-black">
              Unit
            </th>
            <th className="w-[170px] whitespace-nowrap border-b border-[#eaeaed] bg-[#f5f5f7] px-4 py-3 text-left text-xs font-normal text-black">
              Tenants
            </th>
            <th className="w-[120px] whitespace-nowrap border-b border-[#eaeaed] bg-[#f5f5f7] px-3 py-3 text-left text-xs font-normal text-black">
              Program
            </th>
            <th className="w-[90px] whitespace-nowrap border-b border-[#eaeaed] bg-[#f5f5f7] px-3 py-3 text-left text-xs font-normal text-black">
              Type
            </th>
            <th className="w-[120px] whitespace-nowrap border-b border-[#eaeaed] bg-[#f5f5f7] px-3 py-3 text-left text-xs font-normal text-black">
              <span className="inline-flex items-center gap-1">
                Effective Date
                <Info className="h-4 w-4 text-[#838385]" strokeWidth={1.5} />
              </span>
            </th>
            <th className="w-[120px] whitespace-nowrap border-b border-[#eaeaed] bg-[#f5f5f7] px-3 py-3 text-left text-xs font-normal text-black">
              <span className="inline-flex items-center gap-1">
                Due Date
                <ArrowDown className="h-4 w-4 text-black" />
              </span>
            </th>
            <th className="w-[150px] whitespace-nowrap border-b border-[#eaeaed] bg-[#f5f5f7] px-3 py-3 text-left text-xs font-normal text-black">
              Status
            </th>
            <th className="w-[80px] whitespace-nowrap border-b border-[#eaeaed] bg-[#f5f5f7] px-3 py-3 text-left text-xs font-normal text-black">
              TTP
            </th>
            <th className="w-[80px] whitespace-nowrap border-b border-[#eaeaed] bg-[#f5f5f7] px-3 py-3 text-left text-xs font-normal text-black">
              HAP
            </th>
            <th className="w-[90px] whitespace-nowrap border-b border-[#eaeaed] bg-[#f5f5f7] px-3 py-3 text-left text-xs font-normal text-black">
              Tenant Rent
            </th>
            <th className="w-[130px] whitespace-nowrap border-b border-[#eaeaed] bg-[#f5f5f7] px-3 py-3 text-left text-xs font-normal text-black">
              TRACS
            </th>
            <th className="w-[90px] whitespace-nowrap border-b border-[#eaeaed] bg-[#f5f5f7] px-3 py-3 text-left text-xs font-normal text-black">
              Progress
            </th>
          </tr>
        </thead>
        <tbody>
          {sortedCertifications.map((cert) => (
            <CertificationRow key={cert.id} certification={cert} />
          ))}
        </tbody>
      </table>
    </div>
  );
};

interface CertificationRowProps {
  certification: Certification;
}

const CertificationRow = ({ certification }: CertificationRowProps) => {
  const navigate = useNavigate();
  const daysFromDue = getDaysFromDue(certification.certificationDueDate);

  const handleRowClick = () => {
    navigate(`/application/${certification.id}`);
  };

  return (
    <tr
      className="h-[68px] cursor-pointer border-b border-[#f5f5f7] bg-white hover:bg-gray-50"
      onClick={handleRowClick}
    >
      <td className="w-[140px] px-3 py-3 text-xs text-black">
        {certification.building}
      </td>
      <td className="w-[56px] px-3 py-3 text-xs text-black">
        {certification.unit}
      </td>
      <td className="w-[170px] px-4 py-4">
        <TenantsCell tenants={certification.tenants} certificationId={certification.id} />
      </td>
      <td className="w-[120px] px-3 py-3">
        <ProgramsList programs={certification.programs} />
      </td>
      <td className="w-[90px] px-3 py-3 text-xs text-black">
        {getCertTypeShort(certification.certificationType)}
      </td>
      <td className="w-[120px] px-3 py-3 text-xs text-black">
        {certification.effectiveDate}
      </td>
      <td className="w-[120px] px-3 py-3">
        <div className="flex flex-col">
          <span className="text-xs text-black">{certification.certificationDueDate}</span>
          <span className="text-xs text-[#838385]">{daysFromDue}d</span>
        </div>
      </td>
      <td className="w-[150px] px-3 py-3">
        <CertificationStatusBadge status={certification.status} />
      </td>
      <td className="w-[80px] px-3 py-3 text-xs font-medium text-black">
        {formatDollar(certification.ttp)}
      </td>
      <td className="w-[80px] px-3 py-3 text-xs font-medium text-[#065F46]">
        {formatDollar(certification.hap)}
      </td>
      <td className="w-[90px] px-3 py-3 text-xs text-black">
        {formatDollar(certification.tenantRent)}
      </td>
      <td className="w-[130px] px-3 py-3">
        <TRACSStatusBadge status={certification.tracsStatus} />
      </td>
      <td className="w-[90px] px-3 py-3">
        <ProgressIndicator progress={certification.progress} />
      </td>
    </tr>
  );
};

export default CertificationsTable;
