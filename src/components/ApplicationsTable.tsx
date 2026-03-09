import { FileText, ArrowUpDown } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Application {
  id: string;
  building: string;
  waitingOn?: string;
  status: string;
  recertDueDate: string;
  unitNumber: string;
  moveIn: string;
  tenants: { name: string; progress: string; submissionTime?: string }[];
  submissionTime?: string;
  timeInReview: string;
  lastAgentTouch: string;
  lastApplicantTouch: string;
}

const applications: Application[] = [
  {
    id: "489",
    building: "Application Dev",
    waitingOn: "Waiting on Applicant",
    status: "Submitted",
    recertDueDate: "Jan 14, 2025",
    unitNumber: "034-404",
    moveIn: "Mar 01, 2025",
    tenants: [{ name: "Samuel McDermott", progress: "89%" }],
    submissionTime: "Jan 29, 2025 2:37 PM",
    timeInReview: "8187h",
    lastAgentTouch: "Dec 29, 10:58 AM",
    lastApplicantTouch: "Oct 4, 5:12 PM",
  },
  {
    id: "490",
    building: "Application Dev",
    status: "Submitted",
    recertDueDate: "Feb 06, 2025",
    unitNumber: "034-404",
    moveIn: "Feb 21, 2025",
    tenants: [{ name: "Nick Prentice", progress: "100%" }],
    submissionTime: "Feb 13, 2025 12:14 PM",
    timeInReview: "7829h",
    lastAgentTouch: "Oct 02, 2:59 PM",
    lastApplicantTouch: "–",
  },
  {
    id: "491",
    building: "Application Dev",
    waitingOn: "Waiting on Applicant",
    status: "Submitted",
    recertDueDate: "Mar 15, 2025",
    unitNumber: "7C",
    moveIn: "May 01, 2025",
    tenants: [
      { name: "Oksana Test Lukianovets", progress: "100%", submissionTime: "Apr 30, 2025 4:28 PM" },
      { name: "Sana San", progress: "100%", submissionTime: "Apr 30, 2025 5:28 PM" },
      { name: "Akshay Ramaswamy", progress: "22%", submissionTime: "–" },
    ],
    timeInReview: "–",
    lastAgentTouch: "Sep 25, 3:57 PM",
    lastApplicantTouch: "Jan 04, 4:20 PM",
  },
  {
    id: "492",
    building: "Application Dev",
    status: "Submitted",
    recertDueDate: "Jan 28, 2025",
    unitNumber: "034-404",
    moveIn: "Feb 07, 2025",
    tenants: [{ name: "Cadee Qiu", progress: "100%" }],
    submissionTime: "Jan 30, 2025 11:56 AM",
    timeInReview: "8166h",
    lastAgentTouch: "–",
    lastApplicantTouch: "–",
  },
  {
    id: "493",
    building: "Application Dev",
    status: "Submitted",
    recertDueDate: "Feb 10, 2025",
    unitNumber: "034-404",
    moveIn: "Feb 15, 2025",
    tenants: [{ name: "Kelsie Stoutamyer", progress: "100%" }],
    submissionTime: "Feb 04, 2025 3:17 PM",
    timeInReview: "8042h",
    lastAgentTouch: "–",
    lastApplicantTouch: "–",
  },
  {
    id: "494",
    building: "Application Dev",
    status: "Submitted",
    recertDueDate: "Apr 20, 2025",
    unitNumber: "034-404",
    moveIn: "May 07, 2025",
    tenants: [{ name: "Emma Ashwin-Rinaldi", progress: "100%" }],
    submissionTime: "Feb 09, 2025 7:23 PM",
    timeInReview: "7918h",
    lastAgentTouch: "–",
    lastApplicantTouch: "–",
  },
  {
    id: "495",
    building: "Application Dev",
    status: "Submitted",
    recertDueDate: "Feb 20, 2025",
    unitNumber: "034-404",
    moveIn: "Mar 01, 2025",
    tenants: [{ name: "Test AG", progress: "100%" }],
    submissionTime: "Feb 13, 2025 1:13 PM",
    timeInReview: "7828h",
    lastAgentTouch: "–",
    lastApplicantTouch: "–",
  },
  {
    id: "496",
    building: "Application Dev",
    status: "Submitted",
    recertDueDate: "Feb 22, 2025",
    unitNumber: "034-404",
    moveIn: "Mar 01, 2025",
    tenants: [{ name: "Kelsie Stoutamyer", progress: "100%" }],
    submissionTime: "Feb 13, 2025 7:41 PM",
    timeInReview: "7822h",
    lastAgentTouch: "–",
    lastApplicantTouch: "–",
  },
  {
    id: "497",
    building: "Application Dev",
    status: "Submitted",
    recertDueDate: "Feb 12, 2025",
    unitNumber: "034-404",
    moveIn: "Feb 18, 2025",
    tenants: [{ name: "Arlandra Addams", progress: "100%" }],
    submissionTime: "Feb 14, 2025 5:41 PM",
    timeInReview: "7800h",
    lastAgentTouch: "–",
    lastApplicantTouch: "–",
  },
  {
    id: "498",
    building: "Application Dev",
    status: "Submitted",
    recertDueDate: "Apr 25, 2025",
    unitNumber: "034-404",
    moveIn: "May 07, 2025",
    tenants: [{ name: "Lauren Snyder", progress: "100%" }],
    submissionTime: "Feb 17, 2025 3:21 PM",
    timeInReview: "7730h",
    lastAgentTouch: "–",
    lastApplicantTouch: "–",
  },
  {
    id: "499",
    building: "Application Dev",
    status: "Submitted",
    recertDueDate: "Apr 30, 2025",
    unitNumber: "034-404",
    moveIn: "May 07, 2025",
    tenants: [{ name: "Lauren Snyder", progress: "100%" }],
    submissionTime: "Feb 17, 2025 5:02 PM",
    timeInReview: "7728h",
    lastAgentTouch: "–",
    lastApplicantTouch: "–",
  },
];

const SortIcon = () => (
  <ArrowUpDown className="ml-1 inline h-3 w-3 text-muted-foreground" />
);

const ApplicationsTable = () => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1400px] text-[13px]">
        <thead>
          <tr className="border-b border-border bg-table-header">
            <th className="w-[100px] whitespace-nowrap px-3 py-2.5 text-left font-medium text-foreground">
              <span className="inline-flex items-center gap-1">
                Building <SortIcon />
              </span>
            </th>
            <th className="w-[150px] whitespace-nowrap px-3 py-2.5 text-left font-medium text-foreground">
              Waiting On
            </th>
            <th className="w-[80px] whitespace-nowrap px-3 py-2.5 text-left font-medium text-foreground">
              Status
            </th>
            <th className="w-[120px] whitespace-nowrap px-3 py-2.5 text-left font-medium text-foreground">
              <span className="inline-flex items-center gap-1">
                Recert Due Date <SortIcon />
              </span>
            </th>
            <th className="w-[70px] whitespace-nowrap px-3 py-2.5 text-left font-medium text-foreground">
              <span className="inline-flex items-center gap-1">
                Unit # <SortIcon />
              </span>
            </th>
            <th className="w-[100px] whitespace-nowrap px-3 py-2.5 text-left font-medium text-foreground">
              <span className="inline-flex items-center gap-1">
                Move-in <SortIcon />
              </span>
            </th>
            <th className="w-[160px] whitespace-nowrap px-3 py-2.5 text-left font-medium text-foreground">
              <span className="inline-flex items-center gap-1">
                Tenants <SortIcon />
              </span>
            </th>
            <th className="w-[70px] whitespace-nowrap px-3 py-2.5 text-left font-medium text-foreground">
              Progress
            </th>
            <th className="w-[150px] whitespace-nowrap px-3 py-2.5 text-left font-medium text-foreground">
              Submission Time
            </th>
            <th className="w-[110px] whitespace-nowrap px-3 py-2.5 text-left font-medium text-foreground">
              <span className="inline-flex items-center gap-1">
                Time in Review <SortIcon />
              </span>
            </th>
            <th className="w-[130px] whitespace-nowrap px-3 py-2.5 text-left font-medium text-foreground">
              <span className="inline-flex items-center gap-1">
                Last Agent Touch <SortIcon />
              </span>
            </th>
            <th className="w-[140px] whitespace-nowrap px-3 py-2.5 text-left font-medium text-foreground">
              Last Applicant Touch
            </th>
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => (
            <ApplicationRow key={app.id} application={app} />
          ))}
        </tbody>
      </table>
    </div>
  );
};

const ApplicationRow = ({ application }: { application: Application }) => {
  const navigate = useNavigate();
  const hasMultipleTenants = application.tenants.length > 1;

  const handleRowClick = () => {
    navigate(`/application/${application.id}`);
  };

  const handleTenantClick = (e: React.MouseEvent, tenantName: string) => {
    e.stopPropagation();
    navigate(`/application/${application.id}?tab=applicant-1`);
  };

  // For rows with single tenant
  if (!hasMultipleTenants) {
    const tenant = application.tenants[0];
    return (
      <tr 
        className="border-b border-border hover:bg-muted/30 cursor-pointer"
        onClick={handleRowClick}
      >
        <td className="w-[100px] px-3 py-2.5">
          <div className="flex items-start gap-2">
            <FileText className="mt-0.5 h-4 w-4 flex-shrink-0 text-link" />
            <span className="whitespace-normal text-foreground leading-tight">
              Application<br />Dev
            </span>
          </div>
        </td>
        <td className="w-[150px] px-3 py-2.5">
          {application.waitingOn && (
            <span className="inline-flex items-center rounded-full bg-status-waiting-bg px-2 py-0.5 text-xs font-medium text-status-waiting">
              {application.waitingOn}
            </span>
          )}
        </td>
        <td className="w-[80px] px-3 py-2.5 text-foreground">{application.status}</td>
        <td className="w-[120px] px-3 py-2.5 text-foreground">{application.recertDueDate}</td>
        <td className="w-[70px] px-3 py-2.5 text-foreground">{application.unitNumber}</td>
        <td className="w-[100px] px-3 py-2.5 text-foreground">{application.moveIn}</td>
        <td className="w-[160px] px-3 py-2.5">
          <button 
            onClick={(e) => handleTenantClick(e, tenant.name)}
            className="text-link hover:underline text-left"
          >
            {tenant.name}
          </button>
        </td>
        <td className="w-[70px] px-3 py-2.5 text-foreground">{tenant.progress}</td>
        <td className="w-[150px] px-3 py-2.5 text-foreground">{application.submissionTime}</td>
        <td className="w-[110px] px-3 py-2.5">
          <span className="text-highlight">{application.timeInReview}</span>
        </td>
        <td className="w-[130px] px-3 py-2.5 text-foreground">{application.lastAgentTouch}</td>
        <td className="w-[140px] px-3 py-2.5 text-foreground">{application.lastApplicantTouch}</td>
      </tr>
    );
  }

  // For rows with multiple tenants - display them stacked in same row visually
  return (
    <tr 
      className="border-b border-border hover:bg-muted/30 cursor-pointer"
      onClick={handleRowClick}
    >
      <td className="w-[100px] px-3 py-2.5 align-top">
        <div className="flex items-start gap-2">
          <FileText className="mt-0.5 h-4 w-4 flex-shrink-0 text-link" />
          <span className="whitespace-normal text-foreground leading-tight">
            Application<br />Dev
          </span>
        </div>
      </td>
      <td className="w-[150px] px-3 py-2.5 align-top">
        {application.waitingOn && (
          <span className="inline-flex items-center rounded-full bg-status-waiting-bg px-2 py-0.5 text-xs font-medium text-status-waiting">
            {application.waitingOn}
          </span>
        )}
      </td>
      <td className="w-[80px] px-3 py-2.5 text-foreground align-top">{application.status}</td>
      <td className="w-[120px] px-3 py-2.5 text-foreground align-top">{application.recertDueDate}</td>
      <td className="w-[70px] px-3 py-2.5 text-foreground align-top">{application.unitNumber}</td>
      <td className="w-[100px] px-3 py-2.5 text-foreground align-top">{application.moveIn}</td>
      <td className="w-[160px] px-3 py-2.5">
        <div className="flex flex-col gap-0.5">
          {application.tenants.map((tenant, idx) => (
            <button 
              key={idx} 
              onClick={(e) => handleTenantClick(e, tenant.name)}
              className="text-link hover:underline leading-snug text-left"
            >
              {tenant.name}
            </button>
          ))}
        </div>
      </td>
      <td className="w-[70px] px-3 py-2.5">
        <div className="flex flex-col gap-0.5">
          {application.tenants.map((tenant, idx) => (
            <span key={idx} className="text-foreground leading-snug">{tenant.progress}</span>
          ))}
        </div>
      </td>
      <td className="w-[150px] px-3 py-2.5">
        <div className="flex flex-col gap-0.5">
          {application.tenants.map((tenant, idx) => (
            <span key={idx} className="text-foreground leading-snug">{tenant.submissionTime || "–"}</span>
          ))}
        </div>
      </td>
      <td className="w-[110px] px-3 py-2.5 align-top">
        <span className="text-highlight">{application.timeInReview}</span>
      </td>
      <td className="w-[130px] px-3 py-2.5 text-foreground align-top">{application.lastAgentTouch}</td>
      <td className="w-[140px] px-3 py-2.5 text-foreground align-top">{application.lastApplicantTouch}</td>
    </tr>
  );
};

export default ApplicationsTable;