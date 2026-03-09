import { Tenant } from "@/types/certification";
import { useNavigate } from "react-router-dom";

interface TenantsCellProps {
  tenants: Tenant[];
  certificationId: string;
}

export const TenantsCell = ({ tenants, certificationId }: TenantsCellProps) => {
  const navigate = useNavigate();

  const handleClick = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    navigate(`/application/${certificationId}?tab=applicant-${index + 1}`);
  };

  const primaryTenant = tenants.find((t) => t.isPrimary) || tenants[0];
  const otherTenants = tenants.filter((t) => t !== primaryTenant);

  return (
    <div className="flex flex-col gap-1">
      <button
        onClick={(e) => handleClick(e, 0)}
        className="flex items-center gap-2 text-left text-xs text-black hover:text-blue-600 hover:underline"
      >
        <span>{primaryTenant.name}</span>
        {primaryTenant.isPrimary && (
          <span className="text-[#838385]">Primary</span>
        )}
      </button>
      {otherTenants.length > 0 && (
        <>
          <div className="h-px w-full bg-[#f5f5f7]" />
          {otherTenants.map((tenant, idx) => (
            <button
              key={idx}
              onClick={(e) => handleClick(e, tenants.indexOf(tenant))}
              className="text-left text-xs text-black hover:text-blue-600 hover:underline"
            >
              {tenant.name}
            </button>
          ))}
        </>
      )}
    </div>
  );
};
