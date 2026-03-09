import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  MessageSquare,
  MessageCircle,
  Phone,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Check,
  X,
  Info,
  AlertTriangle,
  FileText,
  Clock,
  File,
  CreditCard,
  User,
  Settings,
  Calendar,
  Users,
  Shield,
  Wallet,
  AlertCircle,
  History,
  Upload,
  Download,
  ExternalLink,
  DollarSign,
  Briefcase,
  Heart,
  Gift,
  ShieldAlert,
  Home,
  Building,
  Eye,
  TrendingDown,
} from "lucide-react";
import DashboardLayout from "@/layouts/DashboardLayout";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { certifications } from "@/data/certifications";
import ThirdPartyVerificationsSection from "@/components/certification/ThirdPartyVerificationsSection";
import IdentitySection from "@/components/certification/IdentitySection";
import AnomalyDetectionSection from "@/components/certification/AnomalyDetectionSection";
import QuestionnaireResponsesSection from "@/components/certification/QuestionnaireResponsesSection";

import PriorRecertificationsTab from "@/components/certification/PriorRecertificationsTab";
import TimelineTab from "@/components/certification/TimelineTab";
import ThirdPartyVerificationsTab from "@/components/certification/ThirdPartyVerificationsTab";
import DraftFormsTab from "@/components/certification/DraftFormsTab";
import { DecisionTab, FormsVerificationsTab, HistoryTab } from "@/components/certification/tabs";
import OutcomesSection from "@/components/certification/tabs/OutcomesSection";
import CallModal from "@/components/certification/CallModal";
import MessageSidebar from "@/components/certification/MessageSidebar";
import RequestInfoModal, { RequestInfoPrefillData } from "@/components/certification/RequestInfoModal";
import RecertificationAssistant, { RecertificationAssistantTrigger } from "@/components/certification/RecertificationAssistant";
import ApprovalModal from "@/components/certification/ApprovalModal";
import UploadPaperCertModal from "@/components/certification/UploadPaperCertModal";
import NoticeDrawer from "@/components/certification/NoticeDrawer";
import { garciaHouseholdData } from "@/data/forms/form-types";

// Program tabs for scorecard
const programTabs = [
  { id: "section-8-pbra", label: "Section 8 PBRA", status: "Pass" },
];

// Assets data by applicant
const assetsByApplicant: Record<string, {
  assets: Array<{
    name: string;
    description: string;
    annualAmount: number;
    document: string;
    source: string;
    verificationMethod: string;
  }>;
  totalValue: number;
  actualIncome: number;
  imputedRate: number;
  imputedAmount: number;
  usedInCalculation: number;
  status: "Qualified" | "Risk";
  note: string;
}> = {
  "1": {
    assets: [
      {
        name: "Riccardo Garcia",
        description: "Savings Account — HAP-assisted household (verified via bank statement)",
        annualAmount: 3500,
        document: "Bank Statement - Jan 2026",
        source: "Finicity",
        verificationMethod: "Third-Party Bank Verification",
      },
    ],
    totalValue: 3500,
    actualIncome: 12,
    // HUD passbook rate 0.06% per annum (published annually)
    imputedRate: 0.06,
    // Assets ≤ $5,000: use actual income; imputation not triggered
    imputedAmount: 2.10,
    // max(actual $12, imputed $2.10) = $12 since total ≤ $5,000 — actual used
    usedInCalculation: 12,
    status: "Qualified",
    note: "Total assets $3,500 — under $50,000 HOTMA threshold. No imputed income required. Actual income $12/yr included in Annual Gross Income per HUD 4350.3 §5-7.",
  },
  "2": {
    assets: [],
    totalValue: 0,
    actualIncome: 0,
    imputedRate: 0.06,
    imputedAmount: 0,
    usedInCalculation: 0,
    status: "Qualified",
    note: "No assets declared. Under $50,000 HOTMA threshold. No additional documentation required per HUD 4350.3 §5-7.",
  },
};

// Income sources data by applicant
const incomeSourcesByApplicant: Record<string, {
  incomeSources: Array<{
    id: string;
    type: string;
    typeIcon: React.ElementType;
    source: string;
    monthlyAverage: number;
    annualIncome: number;
    verificationMethod: string;
    coverageWindow: { start: string; end: string };
    coverageDays: number;
    status: "Pass" | "Risk" | "Fail";
    requiredDocs: string;
    documents: Array<{
      name: string;
      type: string;
      status: "Included" | "Excluded" | "Pending";
      payPeriod: string;
      verification: "Verified" | "Pending" | "Rejected";
    }>;
  }>;
  selfReportedIncome: number;
  verifiedAnnualIncome: number;
  incomeToRentMultiplier: number;
  overallStatus: "Pass" | "Risk" | "Fail";
  statusMessage: string;
}> = {
  "1": { // Riccardo Garcia - Verified
    incomeSources: [
      {
        id: "wages",
        type: "Wages",
        typeIcon: Briefcase,
        source: "City of Philadelphia Payroll",
        monthlyAverage: 3540,
        annualIncome: 42475,
        verificationMethod: "VOE",
        coverageWindow: { start: "Aug 2025", end: "Jan 2026" },
        coverageDays: 180,
        status: "Pass",
        requiredDocs: "Paystubs (3 months) OR VOE OR TPVR",
        documents: [
          { name: "VOE_Riccardo_2026.pdf", type: "VOE", status: "Included", payPeriod: "Jan 1 - Jan 31", verification: "Verified" },
          { name: "Paystub_Dec_2024.pdf", type: "Paystub", status: "Included", payPeriod: "Dec 1 - Dec 31", verification: "Verified" },
          { name: "Paystub_Nov_2024.pdf", type: "Paystub", status: "Included", payPeriod: "Nov 1 - Nov 30", verification: "Verified" },
        ],
      },
      {
        id: "social-security",
        type: "Social Security",
        typeIcon: Heart,
        source: "Social Security Administration",
        monthlyAverage: 1200,
        annualIncome: 14400,
        verificationMethod: "Award Letter",
        coverageWindow: { start: "Jan 2024", end: "Dec 2024" },
        coverageDays: 365,
        status: "Pass",
        requiredDocs: "SSA Award Letter OR TPVR",
        documents: [
          { name: "SSA_Award_Letter_2024.pdf", type: "Award Letter", status: "Included", payPeriod: "2024 Annual", verification: "Verified" },
        ],
      },
    ],
    selfReportedIncome: 56000,
    verifiedAnnualIncome: 56875,
    incomeToRentMultiplier: 2.1,
    overallStatus: "Pass",
    statusMessage: "Verified Income",
  },
  "2": { // Maria Garcia - Needs Documents
    incomeSources: [
      {
        id: "part-time-employment",
        type: "Part-Time Employment",
        typeIcon: Briefcase,
        source: "Target",
        monthlyAverage: 800,
        annualIncome: 9600,
        verificationMethod: "VOE",
        coverageWindow: { start: "Oct 2025", end: "Jan 2026" },
        coverageDays: 90,
        status: "Risk",
        requiredDocs: "Paystubs (3 months) OR VOE",
        documents: [],
      },
      {
        id: "regular-cash-gifts",
        type: "Regular Cash Gifts",
        typeIcon: Gift,
        source: "Rosa Martinez (mother)",
        monthlyAverage: 300,
        annualIncome: 3600,
        verificationMethod: "Gift Letter",
        coverageWindow: { start: "Jan 2025", end: "Jan 2026" },
        coverageDays: 365,
        status: "Pass",
        requiredDocs: "Notarized Gift Letter AND Bank Statements",
        documents: [
          { name: "Gift_Letter_Maria_Notarized.pdf", type: "Notarized Letter", status: "Included", payPeriod: "2026 Annual", verification: "Verified" },
        ],
      },
    ],
    selfReportedIncome: 13200,
    verifiedAnnualIncome: 3600,
    incomeToRentMultiplier: 0.49,
    overallStatus: "Risk",
    statusMessage: "VOE Pending from Target",
  },
};

// Scorecard data by program - new column structure
const scorecardByProgram: Record<string, Array<{
  category: string;
  categoryIcon: React.ElementType;
  check: string;
  result: string;
  resultExplanation: string;
  aiConfidence: string;
  confidenceExplanation: string;
}>> = {
  "section-8-pbra": [
    {
      category: "Identity",
      categoryIcon: Shield,
      check: "Identity Verification",
      result: "Pass",
      resultExplanation: "Both applicants verified per HUD 4350.3 requirements",
      aiConfidence: "-",
      confidenceExplanation: "-",
    },
    {
      category: "Income",
      categoryIcon: Wallet,
      check: "Annual Gross Income & TTP Calculation",
      result: "Risk",
      resultExplanation: "Maria's part-time employment needs VOE verification — affects TTP/HAP calculation",
      aiConfidence: "Needs Review",
      confidenceExplanation: "Unverified $9,600 from Target may increase Annual Gross Income and TTP",
    },
    {
      category: "Assets",
      categoryIcon: CreditCard,
      check: "Asset Verification (HOTMA)",
      result: "Pass",
      resultExplanation: "$3,500 total household assets — under $50,000 HOTMA threshold",
      aiConfidence: "-",
      confidenceExplanation: "-",
    },
    {
      category: "Anomaly Detection",
      categoryIcon: ShieldAlert,
      check: "Document Anomaly Checks",
      result: "Risk",
      resultExplanation: "2 anomalies detected for Riccardo",
      aiConfidence: "-",
      confidenceExplanation: "Missing pay stubs (Dec 15, Dec 31) and incomplete bank statement",
    },
    {
      category: "HAP Contract Compliance",
      categoryIcon: Building,
      check: "Section 8 PBRA Unit Eligibility",
      result: "Pass",
      resultExplanation: "Unit 215 under active HAP contract HAP-NY-2024-0012",
      aiConfidence: "-",
      confidenceExplanation: "-",
    },
    {
      category: "Household",
      categoryIcon: Users,
      check: "Household Composition",
      result: "Pass",
      resultExplanation: "2-person household meets occupancy standards for unit type",
      aiConfidence: "-",
      confidenceExplanation: "-",
    },
    {
      category: "Prior Recert Discrepancies",
      categoryIcon: AlertCircle,
      check: "Prior Year Comparison",
      result: "Risk",
      resultExplanation: "Income increased +23.2% from prior year — review TTP impact",
      aiConfidence: "Medium",
      confidenceExplanation: "Prior year: $56,875, Current: $70,075 (+$13,200 due to Maria's new part-time job)",
    },
    {
      category: "Questionnaire Discrepancies",
      categoryIcon: AlertCircle,
      check: "Self-Attestation Review",
      result: "Risk",
      resultExplanation: "New income source reported without verification",
      aiConfidence: "High",
      confidenceExplanation: "Maria reported part-time job at Target ($800/mo) - VOE pending",
    },
  ],
};

// Mock data for application - dynamic based on route
const getApplicationData = (certId: string) => {
  // Default data structure
  const baseData = {
    id: certId,
    building: "Riverside Commons",
    unit: "215",
    program: "Section 8 PBRA",
    hapContractNumber: "HAP-NY-2024-0012",
    householdSize: 2,
    recertificationDate: "Mar 01, 2026",
    leaseTerm: "12",
    applicants: [
      {
        id: "1",
        name: "Riccardo Garcia",
        role: "Primary",
        email: "riccardo.garcia@email.com",
        phone: "(215) 990-7036",
        progress: 92,
      },
      {
        id: "2",
        name: "Maria Garcia",
        role: "Co-Applicant",
        email: "maria.garcia@email.com",
        phone: "(215) 990-7037",
        progress: 68,
      },
    ],
    keyEvents: {
      submitted: "Jan 29, 2026 2:37 PM",
      submittedBy: "Riccardo Garcia",
    },
    // PBRA financial data for this household
    householdIncome: {
      annualGrossIncome: 70075,
      adjustedAnnualIncome: 65115, // after $480 dependent + $400 elderly/disabled + $3,960 other deductions
      totalDeductions: 4960,
      monthlyAdjustedIncome: 5426.25,
      ttp: 630,            // max(30% × $5,426.25 = $1,627.88... wait, using cert data: TTP=$630 from certifications.ts
      contractRent: 1150,
      utilityAllowance: 125,
      hap: 520,
      tenantRent: 505,
      grossRent: 1275,
    },
  };

  // Map certification IDs to specific data
  const certificationMap: Record<string, Partial<typeof baseData>> = {
    "489": { building: "Riverside Commons", unit: "215", program: "Section 8 PBRA", hapContractNumber: "HAP-NY-2024-0012" },
    "490": { building: "Oakwood Terrace", unit: "3B", program: "Section 8 PBRA", hapContractNumber: "HAP-NY-2024-0013" },
    "491": { building: "Maple Heights", unit: "7C", program: "Section 8 PBRA", hapContractNumber: "HAP-NY-2024-0014" },
    "492": { building: "Cedar Park Apts", unit: "412", program: "Section 8 PBRA", hapContractNumber: "HAP-NY-2024-0015" },
    "493": { building: "Willowbrook Village", unit: "101-A", program: "Section 8 PBRA", hapContractNumber: "HAP-NY-2024-0016" },
    "494": { building: "Sunrise Gardens", unit: "1205", program: "Section 8 PBRA", hapContractNumber: "HAP-NY-2024-0017" },
    "495": { building: "Elmwood Residences", unit: "2F", program: "Section 8 PBRA", hapContractNumber: "HAP-NY-2024-0018" },
    "496": { building: "Pine Valley Estates", unit: "308", program: "Section 8 PBRA", hapContractNumber: "HAP-NY-2024-0019" },
    "497": { building: "Brookside Manor", unit: "505", program: "Section 8 PBRA", hapContractNumber: "HAP-NY-2024-0020" },
    "498": { building: "Lakeview Heights", unit: "11B", program: "Section 8 PBRA", hapContractNumber: "HAP-NY-2024-0021" },
    "499": { building: "Highland Park", unit: "204", program: "Section 8 PBRA", hapContractNumber: "HAP-NY-2024-0022" },
  };

  const certData = certificationMap[certId] || {};
  return { ...baseData, ...certData, id: certId };
};

// Default applicationData for child components
const applicationData = getApplicationData("489");

const ResultBadge = ({ result }: { result: string }) => {
  switch (result) {
    case "Pass":
      return (
        <span className="inline-flex items-center justify-center rounded-full bg-[#ecfdf5] px-2 py-1 text-xs text-[#3a3a3b]">
          Pass
        </span>
      );
    case "Fail":
      return (
        <span className="inline-flex items-center justify-center rounded-full bg-red-50 px-2 py-1 text-xs text-[#3a3a3b]">
          Fail
        </span>
      );
    case "Risk":
      return (
        <span className="inline-flex items-center justify-center rounded-full bg-[#fff4e6] px-2 py-1 text-xs text-[#3a3a3b]">
          Risk
        </span>
      );
    case "Blocked by Jurisdiction":
      return (
        <span className="inline-flex items-center justify-center rounded-full bg-[#f5f5f7] px-2 py-1 text-xs text-[#3a3a3b]">
          Blocked
        </span>
      );
    default:
      return <span className="text-xs">{result}</span>;
  }
};

// Map old tab URLs to new structure
const tabRedirectMap: Record<string, string> = {
  "scorecard": "overview",
  "decision": "overview",
  "forms-verifications": "documents",
  "history": "timeline",
  "impact-summary": "recertification-history",
  "timeline": "timeline",
  "third-party-verifications": "documents",
  "prior-recertifications": "timeline",
  "draft-forms": "documents",
};

// Get nested section from old tab URL
const getNestedSection = (oldTab: string): string | undefined => {
  switch (oldTab) {
    case "timeline": return "timeline";
    case "prior-recertifications": return "prior-recerts";
    case "third-party-verifications": return "verifications";
    case "draft-forms": return "forms";
    case "scorecard": return "scorecard";
    case "history": return "prior-recerts";
    default: return undefined;
  }
};

const ApplicationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Parse tab from URL, handling legacy redirects
  const getInitialTab = () => {
    const tabParam = searchParams.get("tab") || "overview";
    // Handle old URLs - redirect to new structure
    if (tabRedirectMap[tabParam]) {
      return tabRedirectMap[tabParam];
    }
    // Handle hierarchical URLs (e.g., decision.scorecard)
    const [primaryTab] = tabParam.split(".");
    return primaryTab;
  };

  const getInitialNestedSection = () => {
    const tabParam = searchParams.get("tab") || "overview";
    // Handle old URLs
    if (tabRedirectMap[tabParam]) {
      return getNestedSection(tabParam);
    }
    // Handle hierarchical URLs
    const [, nestedSection] = tabParam.split(".");
    return nestedSection;
  };

  const [activeTab, setActiveTab] = useState(getInitialTab());
  const [nestedSection, setNestedSection] = useState<string | undefined>(getInitialNestedSection());

  // Modal and sidebar states
  const [callModalOpen, setCallModalOpen] = useState(false);
  const [messageSidebarOpen, setMessageSidebarOpen] = useState(false);
  const [requestInfoModalOpen, setRequestInfoModalOpen] = useState(false);
  const [requestInfoPrefillData, setRequestInfoPrefillData] = useState<RequestInfoPrefillData | undefined>();
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [chatAssistantOpen, setChatAssistantOpen] = useState(false);
  const [uploadPaperCertOpen, setUploadPaperCertOpen] = useState(false);
  const [noticeDrawerOpen, setNoticeDrawerOpen] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState<{ type: string; sentDate: string } | null>(null);
  const [selectedMember, setSelectedMember] = useState<{
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
  } | null>(null);

  // Extract just the numeric ID (remove any query params that might be in the path)
  const applicationId = id?.split("?")[0] || "489";

  // Get application data based on certification ID
  const applicationData = getApplicationData(applicationId);

  // Sync tab state when URL changes
  useEffect(() => {
    const tabParam = searchParams.get("tab") || "overview";

    // Handle old URLs - redirect to new structure
    if (tabRedirectMap[tabParam]) {
      const newTab = tabRedirectMap[tabParam];
      const nested = getNestedSection(tabParam);
      setActiveTab(newTab);
      setNestedSection(nested);
      // Update URL to new format
      const newTabParam = nested ? `${newTab}.${nested}` : newTab;
      setSearchParams({ tab: newTabParam }, { replace: true });
      return;
    }

    // Handle hierarchical URLs
    const [primaryTab, nested] = tabParam.split(".");
    setActiveTab(primaryTab);
    setNestedSection(nested);
  }, [searchParams, setSearchParams]);

  // Handle tab change
  const handleTabChange = (tabId: string, expandSection?: string) => {
    // Handle applicant tabs which don't have nested sections
    if (tabId.startsWith("applicant-")) {
      setActiveTab(tabId);
      setNestedSection(undefined);
      const params: Record<string, string> = { tab: tabId };
      if (expandSection) {
        params.expand = expandSection;
      }
      setSearchParams(params);
      return;
    }

    // For main tabs, set the default nested section
    setActiveTab(tabId);
    setNestedSection(undefined);
    setSearchParams({ tab: tabId });
  };

  // Handle call selection
  const handleCallMember = (member: typeof selectedMember) => {
    setSelectedMember(member);
    setCallModalOpen(true);
  };

  // Handle message selection
  const handleMessageMember = (member: typeof selectedMember) => {
    setSelectedMember(member);
    setMessageSidebarOpen(true);
  };

  // Handle anomaly fix requests
  const handleRequestFix = (applicantId: string, checkName: string, details: string) => {
    const evidenceMapping: Record<string, string[]> = {
      "Consecutive Pay Stubs": ["paystub"],
      "Complete Bank Statement Pages": ["bank-statement"],
    };

    setRequestInfoPrefillData({
      applicantId,
      existingEvidenceSelections: evidenceMapping[checkName] || [],
      description: `Action needed: ${details}`,
    });
    setRequestInfoModalOpen(true);
  };

  const tabs = [
    { id: "overview", label: "Overview", icon: FileText },
    { id: "documents", label: "Documents", icon: File },
    { id: "timeline", label: "Timeline", icon: Clock },
    { id: "recertification-history", label: "Recertification History", icon: History },
    ...applicationData.applicants.map((applicant) => ({
      id: `applicant-${applicant.id}`,
      label: applicant.name,
      icon: User,
    })),
  ];

  return (
    <DashboardLayout>
      <div className="flex h-screen flex-col bg-background">
        {/* Header */}
        <header className="flex h-14 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="flex h-8 w-8 items-center justify-center rounded hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4 text-foreground" />
            </button>
            <h1 className="text-base font-semibold text-foreground">
              {applicationData.building} · Unit {applicationData.unit}
            </h1>
            {/* HAP Contract Number */}
            <span className="flex items-center gap-1.5 rounded border border-border bg-muted/50 px-2.5 py-1 text-xs font-medium text-muted-foreground">
              <Building className="h-3.5 w-3.5" />
              {applicationData.hapContractNumber}
            </span>
            {/* Certification Type Badge */}
            {certifications.find(c => c.id === applicationId) && (
              <span className="rounded-full bg-[#ede9ff] px-2.5 py-0.5 text-xs font-medium text-[#7638fa]">
                {certifications.find(c => c.id === applicationId)?.certificationType}
              </span>
            )}
            {/* TRACS Submission Status Badge */}
            {(() => {
              const tracsStatus = certifications.find(c => c.id === applicationId)?.tracsStatus;
              const colorMap: Record<string, string> = {
                "Accepted": "bg-[#ecfdf5] text-[#15803d]",
                "Pending": "bg-[#fefce8] text-[#a16207]",
                "Error": "bg-red-50 text-red-700",
                "Resubmitted": "bg-[#eff6ff] text-[#1d4ed8]",
                "Not Submitted": "bg-[#f5f5f7] text-[#838385]",
              };
              const cls = colorMap[tracsStatus ?? "Not Submitted"] ?? "bg-[#f5f5f7] text-[#838385]";
              return tracsStatus ? (
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>
                  TRACS: {tracsStatus}
                </span>
              ) : null;
            })()}
          </div>
          <div className="flex items-center gap-2">
            <button className="flex h-8 w-8 items-center justify-center rounded border border-border hover:bg-muted">
              <Settings className="h-4 w-4 text-foreground" />
            </button>

            <RecertificationAssistantTrigger onClick={() => setChatAssistantOpen(true)} />

            <button className="flex items-center gap-1.5 rounded border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted">
              <Plus className="h-3.5 w-3.5" />
              Add Note
            </button>

            <button
              onClick={() => setUploadPaperCertOpen(true)}
              className="flex items-center gap-1.5 rounded border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload Paper Cert
            </button>

            {/* Message Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1.5 rounded border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Message
                  <ChevronDown className="h-3 w-3" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {applicationData.applicants.map((applicant) => (
                  <DropdownMenuItem
                    key={applicant.id}
                    onClick={() => handleMessageMember(applicant)}
                    className="flex flex-col items-start"
                  >
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="font-medium">{applicant.name}</span>
                    </div>
                    <span className="ml-5.5 text-xs text-muted-foreground">{applicant.email}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            
            {/* Call Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1.5 rounded bg-[#7638fa] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#7638fa]/90">
                  <Phone className="h-3.5 w-3.5" />
                  Call
                  <ChevronDown className="h-3 w-3" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {applicationData.applicants.map((applicant) => (
                  <DropdownMenuItem
                    key={applicant.id}
                    onClick={() => handleCallMember(applicant)}
                    className="flex flex-col items-start"
                  >
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="font-medium">{applicant.name}</span>
                    </div>
                    <span className="ml-5.5 text-xs text-muted-foreground">{applicant.phone}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            
            {/* View Certification Button */}
            <button className="rounded bg-[#7638fa] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#7638fa]/90">
              View Certification
            </button>
          </div>
        </header>

        {/* Tabs */}
        <div className="border-b border-border">
          <div className="flex items-center gap-1 px-4">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "border-[#7638fa] text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto">
          {activeTab === "overview" && (
            <DecisionTab
              onNavigateToApplicant={handleTabChange}
              applicationData={applicationData}
            >
              <ScorecardTab
                onNavigateToApplicant={handleTabChange}
                applicationData={applicationData}
                onRequestFix={(applicantId, evidenceSelections, description) => {
                  setRequestInfoPrefillData({
                    applicantId,
                    existingEvidenceSelections: evidenceSelections,
                    description,
                  });
                  setRequestInfoModalOpen(true);
                }}
                onSendReminder={() => {
                  setRequestInfoPrefillData({
                    applicantId: "1",
                    existingEvidenceSelections: ["paystub", "bank-statement"],
                    description: "You are almost there! To complete your recertification at Riverside Commons, we need the following:\n\n- Missing pay stubs for Dec 15 and Dec 31 pay periods\n- Complete bank statement (only 4 of 8 pages uploaded)",
                  });
                  setRequestInfoModalOpen(true);
                }}
                onViewIssue={() => handleTabChange("documents")}
                onNoticeClick={(notice) => {
                  setSelectedNotice(notice);
                  setNoticeDrawerOpen(true);
                }}
              />
            </DecisionTab>
          )}
          {activeTab === "recertification-history" && (
            <PriorRecertificationsTab />
          )}
          {activeTab === "documents" && (
            <FormsVerificationsTab
              defaultSection={nestedSection === "verifications" ? "verifications" : "forms"}
            />
          )}
          {activeTab === "timeline" && (
            <TimelineTab />
          )}
          {activeTab.startsWith("applicant-") && (
            <ApplicantTab
              applicantId={activeTab.replace("applicant-", "")}
              initialExpandSection={searchParams.get("expand") || undefined}
              onRequestFix={(checkName, details) =>
                handleRequestFix(activeTab.replace("applicant-", ""), checkName, details)
              }
            />
          )}
        </div>

        {/* Footer */}
        <footer className="flex items-center justify-end gap-2 border-t border-border bg-background px-4 py-3">
          <button 
            onClick={() => setRequestInfoModalOpen(true)}
            className="rounded border border-primary px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/5"
          >
            Request Additional Info
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1 rounded bg-[#7638fa] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#7638fa]/90">
                Decision
                <ChevronDown className="h-3 w-3" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem 
                onClick={() => setApprovalModalOpen(true)}
                className="flex items-center gap-2"
              >
                <div className="h-2 w-2 rounded-full bg-status-new" />
                Approve
              </DropdownMenuItem>
              <DropdownMenuItem className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-status-waiting" />
                Conditionally Approve
              </DropdownMenuItem>
              <DropdownMenuItem className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-destructive" />
                Deny
              </DropdownMenuItem>
              <DropdownMenuItem className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-destructive" />
                Cancel Application
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </footer>
      </div>

      {/* Modals and Sidebars */}
      <CallModal
        open={callModalOpen}
        onOpenChange={setCallModalOpen}
        selectedMember={selectedMember}
        householdMembers={applicationData.applicants}
        buildingName={applicationData.building}
      />

      <MessageSidebar
        open={messageSidebarOpen}
        onOpenChange={setMessageSidebarOpen}
        selectedMember={selectedMember}
        buildingName={applicationData.building}
      />

      <RequestInfoModal
        open={requestInfoModalOpen}
        onOpenChange={(open) => {
          setRequestInfoModalOpen(open);
          if (!open) {
            setRequestInfoPrefillData(undefined);
          }
        }}
        applicants={applicationData.applicants}
        buildingName={applicationData.building}
        prefillData={requestInfoPrefillData}
      />

      <ApprovalModal
        open={approvalModalOpen}
        onOpenChange={setApprovalModalOpen}
        applicationData={applicationData}
      />

      {/* Recertification Chat Assistant */}
      <RecertificationAssistant
        householdName="Garcia"
        isOpen={chatAssistantOpen}
        onClose={() => setChatAssistantOpen(false)}
      />

      {/* Upload Paper Certification Modal */}
      <UploadPaperCertModal
        open={uploadPaperCertOpen}
        onOpenChange={setUploadPaperCertOpen}
        mode="existing"
        existingCertId={applicationId}
        existingCertInfo={{
          building: applicationData.building,
          unit: applicationData.unit,
          tenantName: applicationData.applicants[0]?.name || "",
          certificationType: "Annual Recertification",
        }}
        onComplete={() => {
          handleTabChange("documents");
        }}
      />

      {/* Notice Drawer */}
      <NoticeDrawer
        open={noticeDrawerOpen}
        onOpenChange={setNoticeDrawerOpen}
        notice={selectedNotice}
        buildingName={applicationData.building}
        unitNumber={applicationData.unit}
        tenantName={applicationData.applicants[0]?.name || ""}
        effectiveDate={applicationData.recertificationDate}
      />
    </DashboardLayout>
  );
};

// Scorecard Tab Component
const ScorecardTab = ({
  onNavigateToApplicant,
  applicationData,
  onRequestFix,
  onSendReminder,
  onViewIssue,
  onNoticeClick,
}: {
  onNavigateToApplicant: (tabId: string, expandSection?: string) => void;
  applicationData: ReturnType<typeof getApplicationData>;
  onRequestFix: (applicantId: string, evidenceSelections: string[], description: string) => void;
  onSendReminder: () => void;
  onViewIssue: () => void;
  onNoticeClick: (notice: { type: string; sentDate: string }) => void;
}) => {
  const [expandedRow, setExpandedRow] = useState<number | null>(null);
  const [activeProgramTab, setActiveProgramTab] = useState("section-8-pbra");
  const [impactExpanded, setImpactExpanded] = useState(false);

  const toggleRow = (idx: number) => {
    setExpandedRow(expandedRow === idx ? null : idx);
  };

  // Mock expanded row detail data
  const getRowDetails = (category: string) => {
    if (category === "Identity") {
      return {
        type: "identity",
        applicants: applicationData.applicants.map(applicant => ({
          id: applicant.id,
          name: applicant.name,
          role: applicant.role,
          fields: [
            { label: "Full Name", value: applicant.name, status: "verified" },
            { label: "Phone Number", value: applicant.phone, status: "verified" },
            { label: "SSN", value: "***-**-1234", status: "verified" },
            { label: "Date of Birth", value: "01/15/1990", status: "verified" },
          ],
        })),
      };
    }
    if (category === "Income") {
      return {
        type: "income",
        applicants: applicationData.applicants.map(applicant => {
          const incomeData = incomeSourcesByApplicant[applicant.id];
          return {
            id: applicant.id,
            name: applicant.name,
            role: applicant.role,
            selfReportedIncome: `$${incomeData.selfReportedIncome.toLocaleString()}`,
            verifiedAnnualIncome: `$${incomeData.verifiedAnnualIncome.toLocaleString()}`,
            incomeToRentMultiplier: `${incomeData.incomeToRentMultiplier.toFixed(2)}x`,
            overallStatus: incomeData.overallStatus,
            statusMessage: incomeData.statusMessage,
          };
        }),
        householdIncome: applicationData.householdIncome,
      };
    }
    if (category === "Assets") {
      return {
        type: "assets",
        applicants: applicationData.applicants.map(applicant => {
          const assetData = assetsByApplicant[applicant.id];
          return {
            id: applicant.id,
            name: applicant.name,
            role: applicant.role,
            totalValue: assetData.totalValue,
            actualIncome: assetData.actualIncome,
            imputedAmount: assetData.imputedAmount,
            usedInCalculation: assetData.usedInCalculation,
            status: assetData.status,
            note: assetData.note,
          };
        }),
        householdTotal: Object.values(assetsByApplicant).reduce((sum, a) => sum + a.totalValue, 0),
      };
    }
    if (category === "Anomaly Detection") {
      return {
        type: "anomaly-detection",
        applicants: [
          {
            id: "1",
            name: "Riccardo Garcia",
            role: "Primary",
            status: "Risk",
            summary: "2 anomalies detected",
            checks: [
              { name: "Data Consistency", result: "Pass", explanation: "" },
              { name: "Overlapping Pay Periods", result: "Pass", explanation: "" },
              { name: "Cross-Applicant Duplicate YTD", result: "Pass", explanation: "" },
              { name: "Consecutive Pay Stubs", result: "Fail", explanation: "Missing pay stubs for Dec 15 and Dec 31 pay periods" },
              { name: "Complete Bank Statement Pages", result: "Fail", explanation: "Bank statement only has 4 of 8 pages uploaded" },
            ],
          },
          {
            id: "2",
            name: "Maria Garcia",
            role: "Co-Applicant",
            status: "Pass",
            summary: "No document anomalies",
            checks: [
              { name: "Data Consistency", result: "Pass", explanation: "" },
              { name: "Overlapping Pay Periods", result: "N/A", explanation: "No employment income" },
              { name: "Cross-Applicant Duplicate YTD", result: "N/A", explanation: "No employment income" },
              { name: "Consecutive Pay Stubs", result: "N/A", explanation: "No employment income" },
              { name: "Complete Bank Statement Pages", result: "Pass", explanation: "" },
            ],
          },
        ],
      };
    }
    if (category === "HAP Contract Compliance") {
      return {
        type: "affordable-compliance",
        status: "Pass",
        statusBanner: "Unit 215 active under HAP contract HAP-NY-2024-0012 — all Section 8 PBRA eligibility requirements met",
        setAsides: [
          {
            name: "Section 8 PBRA — Assisted Units Occupied",
            unitType: "2-bedroom units",
            leased: 42,
            required: 40,
            status: "All contracted units occupied — no vacancy concerns",
          },
          {
            name: "HAP Voucher Billing Units (Current Month)",
            unitType: "All bedroom types",
            leased: 42,
            required: 42,
            status: "100% billing — voucher in good standing",
          },
        ],
      };
    }
    if (category === "Household") {
      return {
        type: "household",
        checks: [
          {
            name: "Household Size vs Unit Occupancy",
            result: "Pass",
            explanation: "Household size (2) does not exceed unit occupancy limit (4)",
            confidence: "High",
          },
          {
            name: "Student Status Compliance",
            result: "Pass",
            explanation: "Household is not 100% full-time students. Riccardo Garcia is employed full-time.",
            confidence: "High",
          },
        ],
        details: {
          householdSize: 2,
          unitOccupancyLimit: 4,
          bedrooms: 2,
          fullTimeStudents: 0,
          totalMembers: 2,
        },
      };
    }
    if (category === "Prior Recert Discrepancies") {
      return {
        type: "prior-recert-discrepancies",
        checks: [
          {
            name: "Income Variance from Prior Year",
            result: "Risk",
            explanation: "Reported income increased by 23.2% ($56,875 to $70,075) compared to prior annual recertification",
            confidence: "Medium",
            confidenceExplanation: "Maria started part-time employment at Target ($9,600/year) in October 2024",
          },
          {
            name: "Household Composition Change",
            result: "Pass",
            explanation: "Household composition unchanged from prior certification (2 members)",
            confidence: "High",
            confidenceExplanation: "Matches prior year records",
          },
          {
            name: "Asset Value Comparison",
            result: "Pass",
            explanation: "Total asset value consistent with prior year ($3,500 vs $3,200)",
            confidence: "High",
            confidenceExplanation: "Within expected variance range",
          },
        ],
      };
    }
    if (category === "Questionnaire Discrepancies") {
      return {
        type: "questionnaire-discrepancies",
        checks: [
          {
            name: "Part-Time Employment Declaration",
            result: "Risk",
            explanation: "Maria Garcia declared part-time employment at Target ($800/month), but VOE has not been received from the employer.",
            confidence: "High",
            confidenceExplanation: "Pending employer verification for declared income",
          },
          {
            name: "Savings Account Declaration",
            result: "Pass",
            explanation: "Riccardo Garcia declared savings account and provided bank statement for verification.",
            confidence: "High",
            confidenceExplanation: "Documentation matches declaration",
          },
        ],
      };
    }
    return {
      type: "grid",
      applicant: applicationData.applicants[0].name,
      fields: [
        { label: "Document", value: "Verified", status: "verified" },
        { label: "Source", value: "Direct Upload", status: "pending" },
      ],
    };
  };

  const currentScorecard = scorecardByProgram[activeProgramTab as keyof typeof scorecardByProgram];

  // Look up cert data for sidebar
  const certData = certifications.find(c => c.id === applicationData.id);
  const certType = certData?.certificationType === "Annual Recertification" ? "Annual Recert" :
                   certData?.certificationType === "Move-In Certification" ? "Move-In" :
                   certData?.certificationType === "Interim Recertification" ? "Interim" :
                   certData?.certificationType === "Move-Out/Termination" ? "Move-Out" :
                   certData?.certificationType === "Gross Rent Change" ? "Gross Rent Change" :
                   certData?.certificationType || "Annual Recert";

  return (
    <div className="flex h-full">
      {/* Left Column - Action Items + Progress */}
      <div className="flex-1 min-w-0 overflow-auto bg-[#f5f5f7] p-5 space-y-3">
        {/* Action Items Section */}
        <div className="rounded-lg bg-white p-4 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)]">
          <h2 className="mb-3 text-base font-medium text-foreground">Action Items</h2>
          <div className="space-y-2">
            {/* Action Item 1 */}
            <div className="flex items-center justify-between rounded border border-[#eaeaed] bg-white p-3">
              <div className="flex items-center gap-3">
                <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500"><span className="text-[8px] font-bold text-white">!</span></div>
                <div>
                  <p className="text-sm text-foreground">Overdue Missing Documents</p>
                  <p className="text-xs text-[#838385]">Missing pay stubs (Dec 15, Dec 31) · Bank statement incomplete (4/8 pages)</p>
                </div>
              </div>
              <button onClick={onSendReminder} className="shrink-0 rounded bg-[#7638fa] px-[14px] py-[7px] text-xs text-white hover:bg-[#7638fa]/90">
                Send Reminder
              </button>
            </div>
            {/* Action Item 2 */}
            <div className="flex items-center justify-between rounded border border-[#eaeaed] bg-white p-3">
              <div className="flex items-center gap-3">
                <div className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-amber-500"><span className="text-[8px] font-bold text-white">!</span></div>
                <div>
                  <p className="text-sm text-foreground">Open Issue</p>
                  <p className="text-xs text-[#838385]">Social security number on form does not match social security card</p>
                </div>
              </div>
              <button onClick={onViewIssue} className="shrink-0 rounded bg-[#7638fa] px-[14px] py-[7px] text-xs text-white hover:bg-[#7638fa]/90">
                View Issue
              </button>
            </div>
          </div>
        </div>

        {/* Progress Section */}
        <div className="rounded-lg bg-white p-4 shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] space-y-3">
          <h2 className="text-base font-medium text-foreground">Progress</h2>

          {/* Segmented Control + All Applicants */}
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center rounded bg-[#f5f5f7] p-1">
              <button className="flex items-center gap-1.5 rounded bg-white px-1.5 py-[3px] text-xs font-medium text-[#3a3a3b] shadow-sm">
                <div className="flex h-4 w-4 items-center justify-center rounded-full bg-[#40c057]">
                  <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                </div>
                Section 8 PBRA
              </button>
            </div>
            <div className="flex items-center">
              <select className="h-[30px] rounded border border-[#eaeaed] bg-white px-2.5 text-xs text-[#3a3a3b]">
                <option>All Applicants</option>
                {applicationData.applicants.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Progress Table */}
          <div className="rounded-lg shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#dee2e6] bg-[#f1f3f5]">
                <th className="px-3 py-3 text-left text-xs font-medium text-[#212529] tracking-[-0.12px]">Category</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-[#212529] tracking-[-0.12px]">Check</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-[#212529] tracking-[-0.12px]">Result</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-[#212529] tracking-[-0.12px]">Explanation</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-[#212529] tracking-[-0.12px]">AI Confidence</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-[#212529] tracking-[-0.12px]">Confidence Explanation</th>
              </tr>
            </thead>
          <tbody>
            {currentScorecard.map((row, idx) => {
              const isExpanded = expandedRow === idx;
              const details = getRowDetails(row.category);
              
              return (
                <>
                  <tr 
                    key={idx} 
                    onClick={() => toggleRow(idx)}
                    className={`border-b border-[#e9ecef] cursor-pointer hover:bg-muted/50 transition-colors bg-white ${isExpanded ? 'bg-muted/30' : ''}`}
                  >
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <ChevronRight className={`h-4 w-4 text-muted-foreground transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                        <row.categoryIcon className="h-4 w-4 text-[#7638fa]" />
                        <span className="text-xs text-black tracking-[-0.12px]">{row.category}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-xs text-black tracking-[-0.12px]">{row.check}</td>
                    <td className="px-3 py-3">
                      <ResultBadge result={row.result} />
                    </td>
                    <td className="px-3 py-3 text-xs text-black tracking-[-0.12px] max-w-[300px]">{row.resultExplanation}</td>
                    <td className="px-3 py-3">
                      {row.aiConfidence !== "-" ? (
                        <span className="inline-flex items-center gap-1.5 text-sm">
                          <span className={`h-2 w-2 rounded-full ${
                            row.aiConfidence === "High" ? "bg-status-new" :
                            row.aiConfidence === "Medium" ? "bg-status-waiting" :
                            row.aiConfidence === "Needs Review" ? "bg-amber-500" :
                            "bg-link"
                          }`} />
                          <span className="text-foreground">{row.aiConfidence}</span>
                        </span>
                      ) : (
                        <span className="text-sm text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="px-3 py-3 text-xs text-muted-foreground max-w-[200px]">{row.confidenceExplanation}</td>
                  </tr>
                  {isExpanded && (
                    <tr key={`${idx}-expanded`} className="border-b border-border bg-muted/20">
                      <td colSpan={6} className="px-4 py-6">
                        {details.type === "income" ? (
                          /* Income Cards Layout - Multiple household members */
                          <div className="ml-6 space-y-4">
                            {/* HAP Calculation Card — replaces AMI threshold banner */}
                            <div className="rounded border border-border bg-card p-4">
                              <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">HAP / Rent Calculation — HUD 4350.3</p>
                              <div className="flex gap-8">
                                {/* Left: HAP Waterfall */}
                                <div className="flex-1 space-y-1.5">
                                  <p className="mb-1 text-xs font-medium text-muted-foreground">HAP Waterfall</p>
                                  <div className="flex justify-between text-sm">
                                    <span className="text-foreground">Contract Rent</span>
                                    <span className="font-medium tabular-nums">${applicationData.householdIncome.contractRent.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">− TTP</span>
                                    <span className="tabular-nums text-muted-foreground">−${applicationData.householdIncome.ttp.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between border-t border-border pt-1.5 text-sm font-semibold">
                                    <span className="text-[#7638fa]">= HAP (HUD Pays)</span>
                                    <span className="tabular-nums text-[#7638fa]">${applicationData.householdIncome.hap.toLocaleString()}</span>
                                  </div>
                                </div>
                                {/* Divider */}
                                <div className="w-px bg-border" />
                                {/* Right: Tenant Rent Waterfall */}
                                <div className="flex-1 space-y-1.5">
                                  <p className="mb-1 text-xs font-medium text-muted-foreground">Tenant Rent Breakdown</p>
                                  <div className="flex justify-between text-sm">
                                    <span className="text-foreground">TTP</span>
                                    <span className="font-medium tabular-nums">${applicationData.householdIncome.ttp.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">− Utility Allowance</span>
                                    <span className="tabular-nums text-muted-foreground">−${applicationData.householdIncome.utilityAllowance.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between border-t border-border pt-1.5 text-sm font-semibold">
                                    <span className="text-foreground">= Tenant Rent</span>
                                    <span className="tabular-nums">${applicationData.householdIncome.tenantRent.toLocaleString()}</span>
                                  </div>
                                  {applicationData.householdIncome.utilityAllowance > applicationData.householdIncome.ttp && (
                                    <div className="flex justify-between rounded bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
                                      <span>Utility Reimbursement</span>
                                      <span className="tabular-nums">${(applicationData.householdIncome.utilityAllowance - applicationData.householdIncome.ttp).toLocaleString()}</span>
                                    </div>
                                  )}
                                </div>
                                {/* Divider */}
                                <div className="w-px bg-border" />
                                {/* Gross Rent */}
                                <div className="flex-1 space-y-1.5">
                                  <p className="mb-1 text-xs font-medium text-muted-foreground">Gross Rent Check</p>
                                  <div className="flex justify-between text-sm">
                                    <span className="text-foreground">Contract Rent</span>
                                    <span className="tabular-nums">${applicationData.householdIncome.contractRent.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">+ Utility Allowance</span>
                                    <span className="tabular-nums text-muted-foreground">+${applicationData.householdIncome.utilityAllowance.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between border-t border-border pt-1.5 text-sm font-semibold">
                                    <span className="text-foreground">= Gross Rent</span>
                                    <span className="tabular-nums">${applicationData.householdIncome.grossRent.toLocaleString()}</span>
                                  </div>
                                  <p className="text-xs text-muted-foreground italic">Must ≤ comparable market rent</p>
                                </div>
                              </div>
                            </div>

                            {/* Household Member Cards */}
                            <div className="flex gap-4">
                              {(details as any).applicants.map((applicant: any) => (
                                <div key={applicant.id} className="flex-1 max-w-md rounded border border-border bg-card p-5">
                                  {/* Header with name, badge, and link */}
                                  <div className="mb-4 flex items-center gap-3">
                                    <span className="text-sm font-semibold text-foreground">{applicant.name}</span>
                                    <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                                      {applicant.role}
                                    </span>
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onNavigateToApplicant(`applicant-${applicant.id}`, "income");
                                      }}
                                      className="ml-auto flex items-center gap-1 text-sm font-medium text-link hover:underline"
                                    >
                                      View Details
                                      <ArrowRight className="h-3.5 w-3.5" />
                                    </button>
                                  </div>

                                  {/* Income Details — PBRA */}
                                  <div className="space-y-2 text-sm">
                                    <div className="flex items-center justify-between">
                                      <span className="text-muted-foreground">Self-Reported Income:</span>
                                      <span className="font-medium text-foreground">{applicant.selfReportedIncome}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                      <span className="text-muted-foreground">Verified Annual Income:</span>
                                      <span className="font-medium text-foreground">{applicant.verifiedAnnualIncome}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                      <span className="text-muted-foreground">Annual Income ÷ 12:</span>
                                      <span className="font-medium text-foreground">
                                        {(() => {
                                          const inc = incomeSourcesByApplicant[applicant.id]?.verifiedAnnualIncome ?? 0;
                                          return `$${(inc / 12).toLocaleString(undefined, { maximumFractionDigits: 0 })}/mo`;
                                        })()}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Status Footer */}
                                  <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
                                    {applicant.overallStatus === "Pass" ? (
                                      <>
                                        <div className="flex h-4 w-4 items-center justify-center rounded-full bg-status-new">
                                          <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                                        </div>
                                        <span className="text-sm font-semibold text-status-new">{applicant.statusMessage}</span>
                                      </>
                                    ) : (
                                      <>
                                        <div className="flex h-4 w-4 items-center justify-center rounded-full bg-status-waiting">
                                          <span className="text-[9px] font-bold text-white">!</span>
                                        </div>
                                        <span className="text-sm font-semibold text-status-waiting">{applicant.statusMessage}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : details.type === "identity" ? (
                          /* Identity Verification - show both applicants */
                          <div className="ml-6 flex gap-4">
                            {(details as any).applicants.map((applicant: any) => (
                              <div key={applicant.id} className="flex-1 max-w-md rounded border border-border bg-card p-6">
                                {/* Expanded Card Header */}
                                <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
                                  <div className="flex items-center gap-4">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background">
                                      {applicant.name.split(" ").map((n: string) => n[0]).join("")}
                                    </div>
                                    <div>
                                      <span className="text-base font-medium text-foreground">{applicant.name}</span>
                                      <p className="text-xs text-muted-foreground">{applicant.role}</p>
                                    </div>
                                  </div>
                                  <ResultBadge result="Pass" />
                                </div>
                                
                                {/* Fields Grid */}
                                <div className="grid grid-cols-2 gap-3">
                                  {applicant.fields?.map((field: { label: string; value: string; status: string }, fieldIdx: number) => (
                                    <div key={fieldIdx} className="flex items-center justify-between rounded border border-border bg-background px-3 py-3">
                                      <div>
                                        <p className="text-xs text-muted-foreground">{field.label}</p>
                                        <p className="mt-0.5 text-sm font-medium text-foreground">{field.value}</p>
                                      </div>
                                      {field.status === "verified" && (
                                        <div className="flex h-5 w-5 items-center justify-center rounded-full bg-status-new">
                                          <Check className="h-3 w-3 text-white" strokeWidth={3} />
                                        </div>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : details.type === "assets" ? (
                          /* Assets Cards Layout */
                          <div className="ml-6 space-y-4">
                            {/* Household Total Banner */}
                            <div className="flex items-center gap-2 rounded border border-status-new/30 bg-status-new/10 px-4 py-2">
                              <Check className="h-4 w-4 text-status-new" />
                              <span className="text-sm">
                                <strong>Total Cash Value of Assets for Household:</strong> ${(details as any).householdTotal.toLocaleString()}
                                <span className="text-muted-foreground ml-2">(Under $50,000 HOTMA threshold)</span>
                              </span>
                              <span className="ml-auto rounded-full bg-status-new/20 px-2.5 py-0.5 text-xs font-medium text-status-new">Qualified</span>
                            </div>

                            {/* Applicant Cards */}
                            <div className="flex gap-4">
                              {(details as any).applicants.map((applicant: any) => (
                                <div key={applicant.id} className="flex-1 max-w-md rounded border border-border bg-card p-5">
                                  <div className="mb-4 flex items-center gap-3">
                                    <span className="text-sm font-semibold text-foreground">{applicant.name}</span>
                                    <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                                      {applicant.role}
                                    </span>
                                    <button 
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onNavigateToApplicant(`applicant-${applicant.id}`, "assets");
                                      }}
                                      className="ml-auto flex items-center gap-1 text-sm font-medium text-link hover:underline"
                                    >
                                      View Details
                                      <ArrowRight className="h-3.5 w-3.5" />
                                    </button>
                                  </div>

                                  <div className="space-y-2 text-sm">
                                    <div className="flex items-center justify-between">
                                      <span className="text-muted-foreground">Total Asset Value:</span>
                                      <span className="font-medium text-foreground">${applicant.totalValue.toLocaleString()}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                      <span className="text-muted-foreground">Actual Income:</span>
                                      <span className="font-medium text-foreground">${applicant.actualIncome}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                      <span className="text-muted-foreground">Imputed Income:</span>
                                      <span className="font-medium text-foreground">${applicant.imputedAmount}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                      <span className="text-muted-foreground">Used in Calculation:</span>
                                      <span className="font-medium text-foreground">${applicant.usedInCalculation}</span>
                                    </div>
                                  </div>

                                  <div className="mt-4 border-t border-border pt-4">
                                    <p className="text-xs text-muted-foreground italic">{applicant.note}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : details.type === "anomaly-detection" ? (
                          /* Anomaly Detection - Applicant Cards with Checks */
                          <div className="ml-6 flex gap-4">
                            {(details as any).applicants.map((applicant: any) => (
                              <div key={applicant.id} className="flex-1 max-w-lg rounded border border-border bg-card p-5">
                                {/* Header */}
                                <div className="mb-4 flex items-center gap-3 border-b border-border pb-4">
                                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background">
                                    {applicant.name.split(" ").map((n: string) => n[0]).join("")}
                                  </div>
                                  <div className="flex-1">
                                    <span className="text-sm font-semibold text-foreground">{applicant.name}</span>
                                    <p className="text-xs text-muted-foreground">{applicant.summary}</p>
                                  </div>
                                  <ResultBadge result={applicant.status} />
                                </div>

                                {/* Checks Table */}
                                <div className="space-y-2">
                                  {applicant.checks.map((check: any, checkIdx: number) => (
                                    <div key={checkIdx} className={`flex items-start justify-between rounded px-3 py-2 ${
                                      check.result === "Fail" ? "bg-destructive/5 border border-destructive/20" : "bg-muted/30"
                                    }`}>
                                      <div className="flex-1">
                                        <span className="text-sm font-medium text-foreground">{check.name}</span>
                                        {check.explanation && (
                                          <p className="mt-0.5 text-xs text-muted-foreground">{check.explanation}</p>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-1.5">
                                        {check.result === "Pass" ? (
                                          <div className="flex h-4 w-4 items-center justify-center rounded-full bg-status-new">
                                            <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                                          </div>
                                        ) : check.result === "N/A" ? (
                                          <div className="flex h-4 w-4 items-center justify-center rounded-full bg-muted-foreground/50">
                                            <span className="text-[9px] font-bold text-white">-</span>
                                          </div>
                                        ) : (
                                          <div className="flex h-4 w-4 items-center justify-center rounded-full bg-destructive">
                                            <X className="h-2.5 w-2.5 text-white" strokeWidth={3} />
                                          </div>
                                        )}
                                        <span className={`text-xs font-medium ${
                                          check.result === "Pass" ? "text-status-new" :
                                          check.result === "N/A" ? "text-muted-foreground" : "text-destructive"
                                        }`}>
                                          {check.result}
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                {/* Request Fix button for failed checks */}
                                {applicant.checks.some((check: any) => check.result === "Fail") && (
                                  <div className="mt-4 pt-3 border-t border-border">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        const failedChecks = applicant.checks.filter((c: any) => c.result === "Fail");
                                        const evidenceSelections = failedChecks.flatMap((check: any) => {
                                          const mapping: Record<string, string[]> = {
                                            "Consecutive Pay Stubs": ["paystub"],
                                            "Complete Bank Statement Pages": ["bank-statement"],
                                          };
                                          return mapping[check.name] || [];
                                        });
                                        const description = failedChecks
                                          .map((c: any) => c.details || c.explanation)
                                          .join("\n\n");

                                        onRequestFix(applicant.id, evidenceSelections, `Action needed:\n${description}`);
                                      }}
                                      className="flex items-center gap-1 rounded border border-primary px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/5"
                                    >
                                      <Upload className="h-3 w-3" />
                                      Request Fix
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : details.type === "affordable-compliance" ? (
                          /* Affordable Compliance - Set Aside Progress */
                          <div className="ml-6 space-y-4">
                            {/* Status Banner */}
                            <div className="flex items-center gap-2 rounded border border-status-new/30 bg-status-new/10 px-4 py-3">
                              <Check className="h-4 w-4 text-status-new" />
                              <span className="text-sm font-medium text-status-new">{(details as any).statusBanner}</span>
                            </div>

                            {/* Set Asides */}
                            <div className="rounded border border-border bg-card p-5">
                              <div className="space-y-6">
                                {(details as any).setAsides.map((setAside: any, idx: number) => (
                                  <div key={idx} className="space-y-2">
                                    <div className="flex items-center justify-between">
                                      <span className="text-sm font-medium text-foreground">{setAside.name}</span>
                                      <span className="text-xs text-muted-foreground">{setAside.unitType}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                      <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                                        <div 
                                          className="h-full bg-status-new transition-all rounded-full" 
                                          style={{ width: `${Math.min(100, (setAside.leased / setAside.required) * 100)}%` }} 
                                        />
                                      </div>
                                      <span className="text-sm font-medium text-foreground tabular-nums">
                                        {setAside.leased}/{setAside.required}
                                      </span>
                                    </div>
                                    <p className="text-xs text-status-new">{setAside.status}</p>
                                  </div>
                                ))}
                              </div>

                              {/* Legend */}
                              <div className="mt-6 flex items-center gap-4 border-t border-border pt-4">
                                <div className="flex items-center gap-1.5">
                                  <div className="h-3 w-3 rounded-full bg-status-new" />
                                  <span className="text-xs text-muted-foreground">Leased</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <div className="h-3 w-3 rounded-full bg-status-waiting" />
                                  <span className="text-xs text-muted-foreground">Available</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <div className="h-3 w-3 rounded-full bg-muted" />
                                  <span className="text-xs text-muted-foreground">Missing</span>
                                </div>
                              </div>

                              {/* Link to full compliance details */}
                              <div className="mt-4 pt-4 border-t border-border">
                                <a
                                  href="https://app.meetelise.com/settings/affordable?orgId=2&tab=building-overviews&overviewTab=market-rate&buildingId=b_2918"
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="flex items-center gap-1 text-sm font-medium text-link hover:underline"
                                >
                                  View HAP Contract Compliance Overview
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              </div>
                            </div>
                          </div>
                        ) : details.type === "household" ? (
                          /* Household Checks - nested sub-table */
                          <div className="ml-6">
                            <div className="rounded border border-border bg-card">
                              <table className="w-full text-sm">
                                <thead>
                                  <tr className="border-b border-border bg-muted/30">
                                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Check Name</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Result</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Explanation</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Confidence</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {(details as any).checks.map((check: any, checkIdx: number) => (
                                    <tr key={checkIdx} className="border-b border-border last:border-b-0">
                                      <td className="px-4 py-3 font-medium text-foreground">{check.name}</td>
                                      <td className="px-4 py-3">
                                        <ResultBadge result={check.result} />
                                      </td>
                                      <td className="px-4 py-3 text-muted-foreground">{check.explanation}</td>
                                      <td className="px-4 py-3 text-muted-foreground">{check.confidence}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        ) : details.type === "prior-recert-discrepancies" || details.type === "questionnaire-discrepancies" ? (
                          /* Prior Recert & Questionnaire Discrepancies - table with confidence explanation */
                          <div className="ml-6">
                            <div className="rounded border border-border bg-card">
                              <table className="w-full text-sm">
                                <thead>
                                  <tr className="border-b border-border bg-muted/30">
                                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Check Name</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Result</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Explanation</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">AI Confidence</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Confidence Explanation</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {(details as any).checks.map((check: any, checkIdx: number) => (
                                    <tr key={checkIdx} className="border-b border-border last:border-b-0">
                                      <td className="px-4 py-3 font-medium text-foreground">{check.name}</td>
                                      <td className="px-4 py-3">
                                        <ResultBadge result={check.result} />
                                      </td>
                                      <td className="px-4 py-3 text-muted-foreground max-w-[300px]">{check.explanation}</td>
                                      <td className="px-4 py-3">
                                        <span className="inline-flex items-center gap-1.5 text-sm">
                                          <span className={`h-2 w-2 rounded-full ${
                                            check.confidence === "High" ? "bg-status-new" :
                                            check.confidence === "Medium" ? "bg-status-waiting" :
                                            "bg-link"
                                          }`} />
                                          <span className="text-foreground">{check.confidence}</span>
                                        </span>
                                      </td>
                                      <td className="px-4 py-3 text-muted-foreground max-w-[200px]">{check.confidenceExplanation}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        ) : (
                          /* Default Grid Layout */
                          <div className="ml-6 rounded border border-border bg-card p-6">
                            {/* Expanded Card Header */}
                            <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
                              <div className="flex items-center gap-4">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-foreground text-sm font-semibold text-background">
                                  {(details as any).applicant?.split(" ").map((n: string) => n[0]).join("") || "RG"}
                                </div>
                                <span className="text-base font-medium text-foreground">{(details as any).applicant}</span>
                              </div>
                              <ResultBadge result={row.result} />
                            </div>
                            
                            {/* Fields Grid */}
                            <div className="grid grid-cols-2 gap-4">
                              {(details as any).fields?.map((field: { label: string; value: string; status: string }, fieldIdx: number) => (
                                <div key={fieldIdx} className="flex items-center justify-between rounded border border-border bg-background px-4 py-4">
                                  <div>
                                    <p className="text-xs text-muted-foreground">{field.label}</p>
                                    <p className="mt-1 text-sm font-medium text-foreground">{field.value}</p>
                                  </div>
                                  {field.status === "verified" && (
                                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-status-new">
                                      <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>
      </div>
      </div>
      </div>

      {/* Right Sidebar */}
      <div className="w-[440px] shrink-0 overflow-auto border-l border-[#eaeaed] bg-white p-5 space-y-5">
        {/* Certification Details */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground">Certification Details</h3>
          <div className="flex flex-col gap-1">
            <div className="flex items-start justify-between">
              <span className="text-xs leading-4 text-[#3a3a3b]">Type</span>
              <span className="text-xs leading-4 text-[#3a3a3b]">{certType}</span>
            </div>
            <div className="h-px bg-[#f5f5f7]" />
            <div className="flex items-start justify-between">
              <span className="text-xs leading-4 text-[#3a3a3b]">Due</span>
              <span className="text-xs leading-4 text-[#3a3a3b]">{certData?.certificationDueDate || applicationData.recertificationDate}</span>
            </div>
            <div className="h-px bg-[#f5f5f7]" />
            <div className="flex items-start justify-between">
              <span className="text-xs leading-4 text-[#3a3a3b]">Effective</span>
              <span className="text-xs leading-4 text-[#3a3a3b]">{certData?.effectiveDate || "–"}</span>
            </div>
            <div className="h-px bg-[#f5f5f7]" />
            <div className="flex items-start justify-between">
              <span className="text-xs leading-4 text-[#3a3a3b]">Household Size</span>
              <span className="text-xs leading-4 text-[#3a3a3b]">{applicationData.householdSize}</span>
            </div>
            <div className="h-px bg-[#f5f5f7]" />
            <div className="flex items-start justify-between">
              <span className="text-xs leading-4 text-[#3a3a3b]">Program</span>
              <span className="text-xs leading-4 text-[#3a3a3b]">{applicationData.program}</span>
            </div>
            <div className="h-px bg-[#f5f5f7]" />
            <div className="flex items-start justify-between">
              <span className="text-xs leading-4 text-[#3a3a3b]">HAP Contract</span>
              <span className="text-xs leading-4 text-[#3a3a3b] font-medium">{applicationData.hapContractNumber}</span>
            </div>
            <div className="h-px bg-[#f5f5f7]" />
            <div className="flex items-start justify-between">
              <span className="text-xs leading-4 text-[#3a3a3b]">Contract Rent</span>
              <span className="text-xs leading-4 text-[#3a3a3b]">${applicationData.householdIncome.contractRent.toLocaleString()}</span>
            </div>
            <div className="h-px bg-[#f5f5f7]" />
            <div className="flex items-start justify-between">
              <span className="text-xs leading-4 text-[#3a3a3b]">TTP</span>
              <span className="text-xs leading-4 text-[#3a3a3b]">${applicationData.householdIncome.ttp.toLocaleString()}</span>
            </div>
            <div className="h-px bg-[#f5f5f7]" />
            <div className="flex items-start justify-between">
              <span className="text-xs leading-4 text-[#3a3a3b]">Tenant Rent</span>
              <span className="text-xs leading-4 text-[#3a3a3b]">${applicationData.householdIncome.tenantRent.toLocaleString()}</span>
            </div>
            <div className="h-px bg-[#f5f5f7]" />
            <div className="flex items-start justify-between">
              <span className="text-xs leading-4 text-[#3a3a3b]">HAP</span>
              <span className="text-xs font-medium leading-4 text-[#7638fa]">${applicationData.householdIncome.hap.toLocaleString()}</span>
            </div>
            <div className="h-px bg-[#f5f5f7]" />
            <div className="flex items-start justify-between">
              <span className="text-xs leading-4 text-[#3a3a3b]">TRACS Status</span>
              <span className="text-xs leading-4 text-[#3a3a3b]">{certData?.tracsStatus ?? "–"}</span>
            </div>
          </div>
        </div>

        {/* Impact — PBRA Rent Change */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground">Rent Impact</h3>
          <div className="rounded border border-[#eaeaed] bg-white p-3">
            <button
              onClick={() => setImpactExpanded(!impactExpanded)}
              className="flex w-full items-center justify-between text-left"
            >
              <div>
                <p className="text-xs leading-4 text-[#3a3a3b]">Tenant Rent Adjustment</p>
                <p className="text-base leading-6 text-foreground">-$20</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs leading-4 text-[#838385]">{impactExpanded ? "Hide Details" : "Show Details"}</span>
                {impactExpanded ? (
                  <ChevronUp className="h-4 w-4 text-[#838385]" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-[#838385]" />
                )}
              </div>
            </button>

            {impactExpanded && (
              <div className="mt-3 space-y-3">
                {/* Current */}
                <div className="border-t border-[#eaeaed] pt-3">
                  <p className="text-xs font-medium text-[#3a3a3b] mb-2">Current (Prior Certification)</p>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#838385]">Contract Rent</span>
                      <span className="text-xs text-[#3a3a3b] tabular-nums">$1,150.00</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#838385]">TTP</span>
                      <span className="text-xs text-[#3a3a3b] tabular-nums">$630.00</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#838385]">Tenant Rent</span>
                      <span className="text-xs text-[#3a3a3b] tabular-nums">${garciaHouseholdData.tenantRent.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#838385]">HAP</span>
                      <span className="text-xs font-medium text-[#7638fa] tabular-nums">$520.00</span>
                    </div>
                  </div>
                </div>

                {/* Proposed */}
                <div className="border-t border-[#eaeaed] pt-3">
                  <p className="text-xs font-medium text-[#3a3a3b] mb-2">Proposed (Effective {garciaHouseholdData.effectiveDate})</p>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#838385]">Contract Rent</span>
                      <span className="text-xs text-[#3a3a3b] tabular-nums">$1,150.00</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#838385]">TTP</span>
                      <span className="text-xs text-[#3a3a3b] tabular-nums">$650.00</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#838385]">Tenant Rent</span>
                      <span className="text-xs text-[#3a3a3b] tabular-nums">$485.00 <span className="text-[#838385] font-normal">(TTP − UA $165)</span></span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-[#838385]">HAP</span>
                      <span className="text-xs font-medium text-[#7638fa] tabular-nums">$500.00</span>
                    </div>
                  </div>
                </div>

                {/* Net Change */}
                <div className="border-t border-[#eaeaed] pt-3">
                  <p className="text-xs font-medium text-[#3a3a3b] mb-2">Net Change</p>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-red-600 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
                        Tenant Rent Change
                      </span>
                      <span className="text-xs font-medium text-red-600 tabular-nums">-$20.00</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-red-600 flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
                        HAP Change
                      </span>
                      <span className="text-xs font-medium text-red-600 tabular-nums">-$20.00</span>
                    </div>
                    <p className="text-xs text-[#838385]">Reason: Utility allowance increase ($125 → $165)</p>
                  </div>
                </div>

                {/* View Full Cert Details */}
                <div className="border-t border-[#eaeaed] pt-3">
                  <button className="flex items-center gap-1 text-xs font-medium text-[#7638fa] hover:underline">
                    View HUD-50059 Details
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Notices */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground">Notices</h3>
          {certData?.notices && certData.notices.length > 0 ? (
            <div className="space-y-2">
              {certData.notices.map((notice, idx) => {
                const label = notice.type === "120d" ? "120 Day Reminder" :
                              notice.type === "90d" ? "90 Day Reminder" :
                              notice.type === "60d" ? "60 Day Reminder" :
                              "30 Day Reminder";
                return (
                  <div
                    key={idx}
                    onClick={() => onNoticeClick(notice)}
                    className="flex gap-3 rounded border border-[#eaeaed] p-3 cursor-pointer hover:bg-[#f9f9fb] transition-colors"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-[#ecfdf5]">
                      <MessageCircle className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs leading-4 text-foreground">{label}</p>
                      <p className="text-xs leading-4 text-[#838385]">Sent {notice.sentDate}</p>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[#838385]" />
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">No notices sent</p>
          )}
        </div>

        {/* TRACS Panel — F */}
        <TRACSSidebarPanel certData={certData} />

        {/* EIV Panel — G */}
        <EIVSidebarPanel certData={certData} />
      </div>
    </div>
  );
};

// TRACS Sidebar Panel Component
const TRACSSidebarPanel = ({ certData }: { certData: ReturnType<typeof certifications.find> }) => {
  const [expanded, setExpanded] = useState(false);

  const submission = certData?.tracsSubmission;
  const status = certData?.tracsStatus ?? "Not Submitted";

  const statusColorMap: Record<string, { bg: string; text: string }> = {
    Accepted:      { bg: "bg-[#ecfdf5]", text: "text-[#15803d]" },
    Pending:       { bg: "bg-[#fefce8]", text: "text-[#a16207]" },
    Error:         { bg: "bg-red-50",    text: "text-red-700"   },
    Resubmitted:   { bg: "bg-[#eff6ff]", text: "text-[#1d4ed8]" },
    "Not Submitted": { bg: "bg-[#f5f5f7]", text: "text-[#838385]" },
  };
  const sc = statusColorMap[status] ?? statusColorMap["Not Submitted"];

  // Resolve error definitions from tracs-errors map (inline for simplicity)
  const TRACS_ERR_NAMES: Record<string, { name: string; severity: string; description: string }> = {
    F023: { name: "Duplicate Certification", severity: "error",    description: "A certification with the same contract, unit, tenant, and effective date already exists in TRACS." },
    T018: { name: "Tenant Not Found",         severity: "error",    description: "The tenant SSN or Tenant ID on the MAT10 does not match any tenant in TRACS for this contract." },
    E042: { name: "HAP Amount Out of Range",  severity: "error",    description: "The HAP amount submitted exceeds the maximum allowable HAP for this unit or is negative." },
    B007: { name: "Invalid Cert Type",        severity: "error",    description: "The certification type submitted is not valid given the current unit occupancy status in TRACS." },
    C015: { name: "Contract Rent Mismatch",   severity: "critical", description: "The contract rent submitted does not match the rent on file in TRACS for this unit type." },
    I031: { name: "Income Calculation Error", severity: "error",    description: "TRACS detected an inconsistency in income calculation fields on the MAT10 record." },
  };

  const errorDefs = (submission?.errorCodes ?? []).map(code => ({
    code,
    ...(TRACS_ERR_NAMES[code] ?? { name: "Unknown Error", severity: "error", description: "Unrecognized TRACS error code. Contact your PBCA for guidance." }),
  }));

  return (
    <div className="space-y-2">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between text-left"
      >
        <h3 className="text-sm font-medium text-foreground">TRACS Submission</h3>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      {expanded && (
        <div className="rounded border border-[#eaeaed] bg-white p-3 space-y-3">
          {/* Status Row */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#838385]">Status</span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${sc.bg} ${sc.text}`}>
              {status}
            </span>
          </div>

          {/* MAT Record Type */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#838385]">MAT Record Type</span>
            <span className="text-xs font-medium text-[#3a3a3b]">{submission?.recordType ?? "MAT10"}</span>
          </div>

          {/* Submission Date */}
          {submission?.submissionDate && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#838385]">Submitted</span>
              <span className="text-xs text-[#3a3a3b]">{submission.submissionDate}</span>
            </div>
          )}

          {/* Acceptance Date */}
          {submission?.acceptanceDate && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#838385]">Accepted</span>
              <span className="text-xs text-[#3a3a3b]">{submission.acceptanceDate}</span>
            </div>
          )}

          {/* Resubmission Count */}
          {(submission?.resubmissionCount ?? 0) > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#838385]">Resubmissions</span>
              <span className="text-xs text-[#3a3a3b]">{submission!.resubmissionCount}</span>
            </div>
          )}

          {/* Error Codes */}
          {errorDefs.length > 0 && (
            <div className="space-y-2 border-t border-[#f5f5f7] pt-3">
              <p className="text-xs font-medium text-red-700">Errors ({errorDefs.length})</p>
              {errorDefs.map(err => (
                <div key={err.code} className="rounded border border-red-200 bg-red-50 p-2.5 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-red-600" />
                    <span className="text-xs font-semibold text-red-700">{err.code}: {err.name}</span>
                  </div>
                  <p className="text-xs text-red-600">{err.description}</p>
                </div>
              ))}
            </div>
          )}

          {/* Resubmit Button */}
          <button
            className="mt-1 flex w-full items-center justify-center gap-1.5 rounded border border-[#7638fa] px-3 py-2 text-xs font-medium text-[#7638fa] hover:bg-[#7638fa]/5 transition-colors"
          >
            <Upload className="h-3.5 w-3.5" />
            {status === "Error" || status === "Resubmitted" ? "Resubmit to TRACS" : "Submit to TRACS"}
          </button>
        </div>
      )}
    </div>
  );
};

// EIV Sidebar Panel Component
const EIVSidebarPanel = ({ certData }: { certData: ReturnType<typeof certifications.find> }) => {
  const [expanded, setExpanded] = useState(false);

  const eivRecord = certData?.eivRecord;
  const eivStatus = certData?.eivStatus ?? "Not Started";

  const eivStatusColorMap: Record<string, { bg: string; text: string }> = {
    "Discrepancies Resolved": { bg: "bg-[#ecfdf5]",  text: "text-[#15803d]" },
    "Reviewed":              { bg: "bg-[#eff6ff]",  text: "text-[#1d4ed8]" },
    "Report Pulled":         { bg: "bg-[#fefce8]",  text: "text-[#a16207]" },
    "Not Started":           { bg: "bg-[#f5f5f7]",  text: "text-[#838385]" },
  };
  const ec = eivStatusColorMap[eivStatus] ?? eivStatusColorMap["Not Started"];

  const discrepancies = eivRecord?.discrepancies ?? [];
  const unresolvedCount = discrepancies.filter(d => !d.resolved).length;

  return (
    <div className="space-y-2">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between text-left"
      >
        <h3 className="text-sm font-medium text-foreground">EIV Verification</h3>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        )}
      </button>

      {expanded && (
        <div className="rounded border border-[#eaeaed] bg-white p-3 space-y-3">
          {/* EIV Status */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#838385]">EIV Status</span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ec.bg} ${ec.text}`}>
              {eivStatus}
            </span>
          </div>

          {/* Income Report Status */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#838385]">Income Report</span>
            <span className="text-xs text-[#3a3a3b]">
              {eivRecord?.reportPulledDate ? `Pulled ${eivRecord.reportPulledDate}` : "Not Pulled"}
            </span>
          </div>

          {/* Review Date */}
          {eivRecord?.reviewedDate && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#838385]">Reviewed</span>
              <span className="text-xs text-[#3a3a3b]">{eivRecord.reviewedDate}</span>
            </div>
          )}

          {/* Discrepancy Report Status */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-[#838385]">Discrepancy Report</span>
            <span className={`text-xs font-medium ${
              unresolvedCount > 0 ? "text-status-waiting" : "text-status-new"
            }`}>
              {discrepancies.length === 0
                ? "No discrepancies"
                : unresolvedCount > 0
                ? `${unresolvedCount} unresolved`
                : "All resolved"}
            </span>
          </div>

          {/* Discrepancy Details */}
          {discrepancies.length > 0 && (
            <div className="space-y-2 border-t border-[#f5f5f7] pt-3">
              <p className="text-xs font-medium text-[#3a3a3b]">Discrepancies</p>
              {discrepancies.map((d, idx) => (
                <div key={idx} className={`rounded border p-2.5 space-y-1 ${
                  d.resolved
                    ? "border-status-new/30 bg-status-new/5"
                    : "border-status-waiting/30 bg-status-waiting/5"
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-foreground">{d.type}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      d.resolved ? "bg-status-new/20 text-status-new" : "bg-status-waiting/20 text-status-waiting"
                    }`}>
                      {d.resolved ? "Resolved" : "Unresolved"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>Reported: ${d.reportedAmount.toLocaleString()}</span>
                    <span>EIV: ${d.eivAmount.toLocaleString()}</span>
                    <span className="font-medium text-foreground">Δ${Math.abs(d.difference).toLocaleString()}</span>
                  </div>
                  {d.resolved && d.resolvedDate && (
                    <p className="text-xs text-muted-foreground">Resolved {d.resolvedDate}{d.resolvedBy ? ` by ${d.resolvedBy}` : ""}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Income Section Component
const IncomeSection = ({ applicantId }: { applicantId: string }) => {
  const incomeData = incomeSourcesByApplicant[applicantId];
  const [activeSourceTab, setActiveSourceTab] = useState("aggregate");

  if (!incomeData) {
    return <p className="text-sm text-muted-foreground">No income data available.</p>;
  }

  const activeSource = incomeData.incomeSources.find(s => s.id === activeSourceTab);

  // Calculate unverified income (sources not passing)
  const unverifiedIncome = incomeData.incomeSources
    .filter(s => s.status !== "Pass")
    .reduce((sum, s) => sum + s.annualIncome, 0);

  // Get sources needing verification
  const sourcesNeedingVerification = incomeData.incomeSources.filter(s => s.status !== "Pass");

  return (
    <div className="space-y-4">
      {/* Income Source Tabs */}
      <div className="flex items-center gap-1">
        {/* Aggregate Tab */}
        <button
          onClick={() => setActiveSourceTab("aggregate")}
          className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            activeSourceTab === "aggregate"
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <DollarSign className="h-4 w-4" />
          Aggregate
        </button>
        {incomeData.incomeSources.map((source) => (
          <button
            key={source.id}
            onClick={() => setActiveSourceTab(source.id)}
            className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              activeSourceTab === source.id
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <source.typeIcon className="h-4 w-4" />
            {source.type} ({source.documents.length})
            <span className="ml-1 font-semibold">${source.annualIncome.toLocaleString()}</span>
            {source.status === "Risk" && (
              <AlertCircle className="h-3.5 w-3.5 text-status-waiting" />
            )}
          </button>
        ))}
        <span className="mx-2 text-muted-foreground">|</span>
        <button className="flex items-center gap-2 rounded-full px-4 py-1.5 text-sm text-muted-foreground hover:text-foreground">
          Unprocessed (0)
        </button>
      </div>

      {/* Aggregate Tab Content */}
      {activeSourceTab === "aggregate" && (
        <div className="space-y-4">
          {/* Total Income Header — PBRA: 3-column with Annual Gross, Deductions, Adjusted */}
          <div className="grid grid-cols-3 gap-4">
            {/* Annual Gross Income */}
            <div className="rounded border border-status-new/30 bg-status-new/5 px-4 py-4">
              <p className="text-sm text-status-new font-medium">Annual Gross Income</p>
              <p className="text-2xl font-bold text-foreground">
                ${incomeData.verifiedAnnualIncome.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Includes asset income (HUD 4350.3 §5-6)</p>
            </div>
            {/* Unverified Income */}
            <div className={`rounded border px-4 py-4 ${unverifiedIncome > 0 ? "border-status-waiting/30 bg-status-waiting/5" : "border-border bg-muted/20"}`}>
              <p className={`text-sm font-medium ${unverifiedIncome > 0 ? "text-status-waiting" : "text-muted-foreground"}`}>
                Unverified Income
              </p>
              <p className="text-2xl font-bold text-foreground">
                ${unverifiedIncome.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">Pending VOE / documentation</p>
            </div>
            {/* Self-Reported Total */}
            <div className="rounded border border-border bg-muted/20 px-4 py-4">
              <p className="text-sm text-muted-foreground">Self-Reported Total</p>
              <p className="text-2xl font-bold text-foreground">
                ${incomeData.selfReportedIncome.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">From questionnaire</p>
            </div>
          </div>

          {/* HUD 4350.3 Deductions & TTP Formula Card */}
          <div className="rounded border border-border bg-card p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Deductions &amp; TTP Formula — HUD 4350.3 §5-10 / §5-8</p>
            <div className="grid grid-cols-2 gap-6">
              {/* Left: Deductions Breakdown */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Allowable Deductions</p>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">$480 × dependents</span>
                    <span className="tabular-nums">$960</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">$400 elderly/disabled</span>
                    <span className="tabular-nums text-muted-foreground">N/A</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Childcare (under 13)</span>
                    <span className="tabular-nums text-muted-foreground">N/A</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Disability assistance</span>
                    <span className="tabular-nums text-muted-foreground">N/A</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Medical (elderly only)</span>
                    <span className="tabular-nums text-muted-foreground">N/A</span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-1 font-medium">
                    <span className="text-foreground">Total Deductions</span>
                    <span className="tabular-nums">$960</span>
                  </div>
                </div>
              </div>
              {/* Right: TTP Formula */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">TTP Formula (4 prongs)</p>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Adj. Annual Income (AGI)</span>
                    <span className="tabular-nums">${(incomeData.verifiedAnnualIncome - 960).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">30% × monthly AGI</span>
                    <span className="tabular-nums">${Math.round(((incomeData.verifiedAnnualIncome - 960) / 12) * 0.30).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">10% × monthly gross</span>
                    <span className="tabular-nums">${Math.round((incomeData.verifiedAnnualIncome / 12) * 0.10).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Welfare rent</span>
                    <span className="tabular-nums text-muted-foreground">$0</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Minimum rent</span>
                    <span className="tabular-nums">$25</span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-1 font-semibold text-[#7638fa]">
                    <span>TTP = max of above</span>
                    <span className="tabular-nums">${Math.round(Math.max(
                      ((incomeData.verifiedAnnualIncome - 960) / 12) * 0.30,
                      (incomeData.verifiedAnnualIncome / 12) * 0.10,
                      0,
                      25
                    )).toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-muted-foreground italic">
                    Controlling prong: {Math.round(((incomeData.verifiedAnnualIncome - 960) / 12) * 0.30) >= Math.max(
                      Math.round((incomeData.verifiedAnnualIncome / 12) * 0.10), 25
                    ) ? "30% of Adjusted Monthly" : "10% of Gross Monthly"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Items Banner */}
          {incomeData.overallStatus !== "Pass" && sourcesNeedingVerification.length > 0 && (
            <div className="rounded border border-status-waiting/30 bg-status-waiting/10 p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle className="h-4 w-4 text-status-waiting" />
                <span className="text-sm font-semibold text-status-waiting">Action Required</span>
              </div>
              <div className="space-y-2">
                {sourcesNeedingVerification.map((source) => (
                  <div key={source.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-foreground">
                        <strong>{source.source}:</strong> {source.requiredDocs}
                      </span>
                    </div>
                    <button
                      onClick={() => setActiveSourceTab(source.id)}
                      className="flex items-center gap-1 rounded bg-status-waiting/20 px-3 py-1.5 text-xs font-medium text-status-waiting hover:bg-status-waiting/30 transition-colors"
                    >
                      <Upload className="h-3 w-3" />
                      Upload Docs
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Income Source Cards Grid */}
          <div className="grid grid-cols-2 gap-3">
            {incomeData.incomeSources.map((source) => {
              const isVerified = source.status === "Pass";
              const borderColor = isVerified ? "border-status-new/50" : "border-status-waiting/50";
              const hasNoDocs = source.documents.length === 0;

              return (
                <button
                  key={source.id}
                  onClick={() => setActiveSourceTab(source.id)}
                  className={`flex items-start gap-3 rounded border-2 ${borderColor} bg-card p-4 text-left transition-colors hover:bg-muted/50`}
                >
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${isVerified ? "bg-status-new/10" : "bg-status-waiting/10"}`}>
                    <source.typeIcon className={`h-5 w-5 ${isVerified ? "text-status-new" : "text-status-waiting"}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-foreground">{source.type}</span>
                      {/* Status Badge */}
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium ${
                        isVerified
                          ? "bg-status-new/10 text-status-new"
                          : "bg-status-waiting/10 text-status-waiting"
                      }`}>
                        {isVerified ? (
                          <>
                            <Check className="h-3 w-3" />
                            Verified
                          </>
                        ) : (
                          <>
                            <AlertCircle className="h-3 w-3" />
                            Pending
                          </>
                        )}
                      </span>
                    </div>
                    <p className="mt-0.5 text-lg font-semibold text-foreground">
                      ${source.annualIncome.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {source.documents.length} document{source.documents.length !== 1 ? "s" : ""}
                      {hasNoDocs && !isVerified && (
                        <span className="ml-1 text-status-waiting">• Needs documentation</span>
                      )}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </button>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button className="flex items-center gap-2 rounded border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              <Plus className="h-4 w-4" />
              Add Documents
            </button>
            <button className="flex items-center gap-2 rounded border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              <Plus className="h-4 w-4" />
              Create Income Manually
            </button>
          </div>
        </div>
      )}

      {activeSource && (
        <div className="space-y-4">
          {/* Verification Status Notice */}
          {activeSource.status !== "Pass" && (
            <div className="rounded border border-status-waiting/30 bg-status-waiting/10 p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="h-4 w-4 text-status-waiting" />
                <span className="text-sm font-semibold text-status-waiting">
                  {activeSource.documents.length === 0
                    ? "Documentation Required"
                    : "Verification Pending"
                  }
                </span>
              </div>
              <p className="text-sm text-foreground mb-3">
                {activeSource.documents.length === 0
                  ? `No documents uploaded for ${activeSource.source}. Please upload the required documentation.`
                  : `Documents for ${activeSource.source} are awaiting verification. ${
                      activeSource.documents.filter(d => d.verification === "Pending").length
                    } document(s) pending review.`
                }
              </p>
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-1 rounded bg-status-waiting px-3 py-1.5 text-xs font-medium text-white hover:bg-status-waiting/90 transition-colors">
                  <Upload className="h-3 w-3" />
                  {activeSource.documents.length === 0 ? "Upload Documents" : "Upload Additional Docs"}
                </button>
                {activeSource.documents.length > 0 && (
                  <button className="flex items-center gap-1 rounded border border-status-waiting px-3 py-1.5 text-xs font-medium text-status-waiting hover:bg-status-waiting/10 transition-colors">
                    <Eye className="h-3 w-3" />
                    Review Documents
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="rounded border border-border bg-muted/20 px-4 py-3">
            <span className="text-sm text-muted-foreground">
              <strong>Required:</strong> {activeSource.requiredDocs}
            </span>
          </div>

          {/* Income Sources Table */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-foreground">Income Sources</h4>
              <div className="inline-flex items-center gap-1 rounded border border-border bg-muted/30 p-0.5 text-xs">
                <button className="rounded px-2 py-1 bg-background shadow-sm font-medium">Net</button>
                <button className="rounded px-2 py-1 text-muted-foreground hover:text-foreground">Gross</button>
              </div>
            </div>
            <div className="rounded border border-border bg-card">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-table-header">
                    <th className="w-8 px-3 py-2"></th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Income Source</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Monthly Avg</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Annual</th>
                    <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Days</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Coverage</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border">
                    <td className="px-3 py-3">
                      <input type="checkbox" checked readOnly className="h-4 w-4 rounded border-border" />
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <activeSource.typeIcon className="h-4 w-4 text-primary" />
                        <span className="font-medium text-foreground">{activeSource.source}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-right font-medium text-foreground">
                      ${activeSource.monthlyAverage.toLocaleString()}
                    </td>
                    <td className="px-3 py-3 text-right font-medium text-foreground">
                      ${activeSource.annualIncome.toLocaleString()}
                    </td>
                    <td className="px-3 py-3 text-right text-muted-foreground">
                      {activeSource.coverageDays}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-muted">
                          <div 
                            className="h-full bg-slate-400 transition-all" 
                            style={{ width: `${Math.min(100, (activeSource.coverageDays / 365) * 100)}%` }} 
                          />
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {activeSource.coverageWindow.start} - {activeSource.coverageWindow.end}
                        </span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Documents Table */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-sm font-semibold text-foreground">Documents</h4>
              <div className="flex items-center gap-2">
                <button className="rounded border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted">
                  Edit Inclusion
                </button>
                <button className="rounded border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted">
                  Edit Fraud
                </button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted">
                      Request Verification
                      <ChevronDown className="h-3 w-3" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Document
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Check className="mr-2 h-4 w-4" />
                      Mark as Received
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Request TPVR
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <button className="flex items-center gap-1 rounded border border-primary px-2.5 py-1 text-xs font-medium text-primary hover:bg-primary/5">
                  <Plus className="h-3 w-3" />
                  Add Documents
                </button>
              </div>
            </div>
            <div className="rounded border border-border bg-card">
              {activeSource.documents.length > 0 ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-table-header">
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Status</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Document</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Type</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Pay Period</th>
                      <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Verification</th>
                      <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeSource.documents.map((doc, idx) => (
                      <tr key={idx} className="border-b border-border last:border-b-0">
                        <td className="px-3 py-3">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                            doc.status === "Included" 
                              ? "bg-status-new/10 text-status-new" 
                              : doc.status === "Excluded"
                              ? "bg-muted text-muted-foreground"
                              : "bg-status-waiting/10 text-status-waiting"
                          }`}>
                            {doc.status === "Included" && <Check className="h-3 w-3" />}
                            {doc.status}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2">
                            <button className="flex items-center gap-1 font-medium text-link hover:underline">
                              <FileText className="h-3.5 w-3.5" />
                              {doc.name}
                            </button>
                            <button className="flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
                              <Eye className="h-3 w-3" />
                              View
                            </button>
                          </div>
                        </td>
                        <td className="px-3 py-3 text-muted-foreground">{doc.type}</td>
                        <td className="px-3 py-3 text-muted-foreground">{doc.payPeriod}</td>
                        <td className="px-3 py-3">
                          <span className={`inline-flex items-center gap-1 text-xs font-medium ${
                            doc.verification === "Verified" 
                              ? "text-status-new" 
                              : doc.verification === "Rejected"
                              ? "text-destructive"
                              : "text-status-waiting"
                          }`}>
                            {doc.verification === "Verified" && <Check className="h-3 w-3" />}
                            {doc.verification}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-right">
                          <button className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
                            <Download className="h-3 w-3" />
                            Download
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <FileText className="mb-2 h-8 w-8 text-muted-foreground/50" />
                  <p className="text-sm text-muted-foreground">No documents uploaded yet.</p>
                  <p className="text-xs text-muted-foreground">Upload documents or request third-party verification.</p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button className="flex items-center gap-2 rounded border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              <Plus className="h-4 w-4" />
              Add Documents
            </button>
            <button className="flex items-center gap-2 rounded border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
              <Plus className="h-4 w-4" />
              Create Income Manually
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Assets Section Component
const AssetsSection = ({ applicantId }: { applicantId: string }) => {
  const assetData = assetsByApplicant[applicantId];

  if (!assetData || assetData.assets.length === 0) {
    return (
      <div className="space-y-4">
        {/* Summary Card */}
        <div className="rounded border border-border bg-muted/20 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Total Cash Value of Assets</p>
              <p className="text-xl font-semibold text-foreground">$0</p>
            </div>
            <span className="rounded-full bg-status-new/20 px-2.5 py-0.5 text-xs font-medium text-status-new">
              Qualified
            </span>
          </div>
          <p className="mt-3 text-xs text-muted-foreground italic">
            Under $50,000 threshold - No additional documentation needed (HOTMA regulations)
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 rounded border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
            <Plus className="h-4 w-4" />
            Add Documents
          </button>
          <button className="flex items-center gap-2 rounded border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
            <Plus className="h-4 w-4" />
            Add Asset Manually
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* HOTMA Threshold Banner + Summary Card */}
      <div className="rounded border border-border bg-muted/20 p-4 space-y-3">
        {/* HOTMA $50k check */}
        <div className={`flex items-center gap-2 rounded px-3 py-2 ${
          assetData.totalValue >= 50000
            ? "border border-status-waiting/30 bg-status-waiting/10"
            : "border border-status-new/30 bg-status-new/10"
        }`}>
          {assetData.totalValue >= 50000 ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-status-waiting" />
          ) : (
            <Check className="h-4 w-4 shrink-0 text-status-new" />
          )}
          <span className="text-xs">
            <strong>HOTMA §50,000 Threshold:</strong>{" "}
            {assetData.totalValue >= 50000
              ? `Assets $${assetData.totalValue.toLocaleString()} exceed threshold — mandatory imputation applies`
              : `Assets $${assetData.totalValue.toLocaleString()} are under threshold — no imputed income required`
            }
          </span>
          <span className={`ml-auto text-xs font-medium ${
            assetData.totalValue >= 50000 ? "text-status-waiting" : "text-status-new"
          }`}>
            {assetData.status}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Total Cash Value of Assets</p>
            <p className="text-xl font-semibold text-foreground">${assetData.totalValue.toLocaleString()}</p>
          </div>
        </div>
        {/* Actual vs. Imputed Comparison */}
        <div className="grid grid-cols-3 gap-4 border-t border-border pt-3">
          <div>
            <p className="text-xs text-muted-foreground">Actual Income</p>
            <p className="text-sm font-medium text-foreground">${assetData.actualIncome}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Imputed ({assetData.imputedRate}% passbook)</p>
            <p className={`text-sm font-medium ${
              assetData.totalValue > 5000 && assetData.imputedAmount > assetData.actualIncome
                ? "text-status-waiting font-semibold"
                : "text-foreground"
            }`}>${assetData.imputedAmount.toFixed(2)}</p>
            {assetData.totalValue <= 5000 && (
              <p className="text-xs text-muted-foreground">Not triggered (assets ≤ $5k)</p>
            )}
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Used in Calculation</p>
            <p className="text-sm font-semibold text-[#7638fa]">${assetData.usedInCalculation}</p>
            <p className="text-xs text-muted-foreground">
              {assetData.totalValue > 5000
                ? `max(actual, imputed)`
                : "actual income used"}
            </p>
          </div>
        </div>
        <p className="mt-1 text-xs text-muted-foreground italic">{assetData.note}</p>
      </div>

      {/* Assets Table */}
      <div className="rounded border border-border bg-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-table-header">
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Name</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Description</th>
              <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Annual Amount</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Document</th>
              <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Source</th>
            </tr>
          </thead>
          <tbody>
            {assetData.assets.map((asset, idx) => (
              <tr key={idx} className="border-b border-border last:border-b-0">
                <td className="px-3 py-3 font-medium text-foreground">{asset.name}</td>
                <td className="px-3 py-3 text-muted-foreground">{asset.description}</td>
                <td className="px-3 py-3 text-right font-medium text-foreground">${asset.annualAmount.toLocaleString()}</td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2">
                    <button className="flex items-center gap-1 text-link hover:underline">
                      <FileText className="h-3.5 w-3.5" />
                      {asset.document}
                    </button>
                    <button className="flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground">
                      <Eye className="h-3 w-3" />
                      View
                    </button>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-muted-foreground">{asset.source}</span>
                    <span className="rounded bg-status-new/10 px-1.5 py-0.5 text-xs text-status-new">Verified</span>
                  </div>
                </td>
              </tr>
            ))}
            {/* Total Row */}
            <tr className="bg-muted/30">
              <td colSpan={2} className="px-3 py-3 font-medium text-foreground">Total Value</td>
              <td className="px-3 py-3 text-right font-semibold text-foreground">${assetData.totalValue.toLocaleString()}</td>
              <td colSpan={2}></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3">
        <button className="flex items-center gap-2 rounded border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
          <Plus className="h-4 w-4" />
          Add Documents
        </button>
        <button className="flex items-center gap-2 rounded border border-primary px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5">
          <Plus className="h-4 w-4" />
          Add Asset Manually
        </button>
      </div>
    </div>
  );
};

// Applicant Tab Component
const ApplicantTab = ({
  applicantId,
  initialExpandSection,
  onRequestFix,
}: {
  applicantId: string;
  initialExpandSection?: string;
  onRequestFix?: (checkName: string, details: string) => void;
}) => {
  const applicant = applicationData.applicants.find((a) => a.id === applicantId);
  const [expandedSections, setExpandedSections] = useState<string[]>(
    initialExpandSection ? [initialExpandSection] : ["income"]
  );

  // Handle initial expand section from URL
  useEffect(() => {
    if (initialExpandSection && !expandedSections.includes(initialExpandSection)) {
      setExpandedSections([...expandedSections, initialExpandSection]);
    }
  }, [initialExpandSection]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  if (!applicant) {
    return (
      <div className="p-4">
        <p className="text-sm text-muted-foreground">Applicant not found.</p>
      </div>
    );
  }

  const sections = [
    { id: "identity", label: "Identity Verification", icon: Shield },
    { id: "income", label: "Income", icon: DollarSign },
    { id: "assets", label: "Assets", icon: CreditCard },
    { id: "anomaly-detection", label: "Anomaly Detection", icon: ShieldAlert },
    { id: "questionnaire", label: "Questionnaire Responses", icon: FileText },
    { id: "third-party", label: "Third Party Verifications", icon: ExternalLink },
  ];

  return (
    <div className="p-4">
      {/* Applicant Header */}
      <div className="mb-6 flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-foreground text-lg font-semibold text-background">
          {applicant.name.split(" ").map(n => n[0]).join("")}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-foreground">{applicant.name}</h2>
            <span className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
              {applicant.role}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">{applicant.email}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Progress</p>
            <p className="text-sm font-medium text-foreground">{applicant.progress}%</p>
          </div>
          <div className="h-2 w-56 overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full transition-all ${
                applicant.progress === 100 
                  ? 'bg-status-new' 
                  : applicant.progress >= 75 
                  ? 'bg-primary' 
                  : applicant.progress >= 50 
                  ? 'bg-status-waiting' 
                  : 'bg-muted-foreground'
              }`}
              style={{ width: `${applicant.progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Accordion Sections */}
      <div className="space-y-3">
        {sections.map((section) => (
          <div key={section.id} className="rounded border border-border bg-card">
            <button
              onClick={() => toggleSection(section.id)}
              className="flex w-full items-center justify-between px-4 py-6 hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <section.icon className="h-5 w-5 text-primary" />
                <span className="text-sm font-semibold text-foreground">{section.label}</span>
              </div>
              {expandedSections.includes(section.id) ? (
                <ChevronUp className="h-5 w-5 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              )}
            </button>
            {expandedSections.includes(section.id) && (
              <div className="border-t border-border px-4 py-4">
                {section.id === "identity" && <IdentitySection applicantId={applicantId} />}
                {section.id === "income" && <IncomeSection applicantId={applicantId} />}
                {section.id === "assets" && <AssetsSection applicantId={applicantId} />}
                {section.id === "anomaly-detection" && <AnomalyDetectionSection applicantId={applicantId} onRequestFix={onRequestFix} />}
                {section.id === "questionnaire" && <QuestionnaireResponsesSection applicantId={applicantId} />}
                {section.id === "third-party" && <ThirdPartyVerificationsSection applicantId={applicantId} />}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ApplicationDetail;
