import {
  CheckSquare,
  Users,
  Calendar,
  BarChart3,
  Building2,
  BookOpen,
  User,
  Phone,
  FileText,
  GraduationCap,
  ChevronRight,
  HelpCircle,
  Headphones,
  Settings,
  ChevronsLeft,
  ChevronDown,
  ClipboardCheck,
  KeyRound,
  LayoutGrid,
  Activity,
  Home as HomeIcon,
  PieChart,
  TrendingUp,
  Send,
  Landmark,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { allVerifications } from "@/data/verification-data";

const ExpandableSection = ({
  children,
  isOpen,
}: {
  children: React.ReactNode;
  isOpen: boolean;
}) => (
  <div
    className={`overflow-hidden transition-all duration-200 ease-in-out ${
      isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
    }`}
  >
    {children}
  </div>
);

const Sidebar = () => {
  const [expandedSections, setExpandedSections] = useState<string[]>(["affordable"]);
  const location = useLocation();
  const pendingVerifications = allVerifications.filter((v) => v.status === "Pending");

  const toggleSection = (section: string) => {
    setExpandedSections((prev) =>
      prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]
    );
  };

  const isExpanded = (section: string) => expandedSections.includes(section);

  const navItemClass =
    "flex items-center gap-2 rounded px-2 py-1.5 text-xs font-normal text-white/60 transition-colors hover:bg-white/10 hover:text-white";
  const navItemWithChevron =
    "flex items-center gap-2 rounded px-2 py-1.5 text-xs font-normal text-white/60 transition-colors hover:bg-white/10 hover:text-white w-full";
  const subItemClass =
    "flex items-center rounded px-2 py-1.5 text-xs font-normal text-white/60 transition-colors hover:bg-white/10 hover:text-white";
  const activeSubItem =
    "flex items-center rounded px-2 py-1.5 text-xs font-normal bg-[#5627ba] text-white";

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-[200px] flex-col bg-black text-white">
      {/* Logo */}
      <div className="flex h-[52px] items-center justify-between overflow-hidden px-4">
        <div className="flex items-center">
          <span className="text-lg font-semibold text-white">Elise</span>
          <span className="text-lg font-light text-white/50">AI</span>
        </div>
        <button className="text-white/40 hover:text-white">
          <ChevronsLeft className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-2">
        <div className="flex flex-col gap-1">
          <a href="#" className={navItemClass}>
            <Activity className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
            <span>Activity</span>
          </a>

          <button
            onClick={() => toggleSection("tasks")}
            className={`${navItemWithChevron} ${location.pathname === "/tasks" ? "bg-white/10 text-white" : ""}`}
          >
            <CheckSquare className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
            <span className="flex-1 text-left">Tasks</span>
            {pendingVerifications.length > 0 && (
              <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#5627ba] px-1 text-[10px] font-medium text-white">
                {pendingVerifications.length}
              </span>
            )}
            <ChevronDown
              className={`h-3.5 w-3.5 text-white/40 transition-transform duration-200 ${
                isExpanded("tasks") ? "" : "-rotate-90"
              }`}
              strokeWidth={1.5}
            />
          </button>
          <ExpandableSection isOpen={isExpanded("tasks")}>
            <div className="ml-6 flex flex-col gap-1">
              <Link
                to="/tasks"
                className={location.pathname === "/tasks" ? activeSubItem : subItemClass}
              >
                All Tasks
              </Link>
              {pendingVerifications.map((v) => (
                <Link
                  key={v.id}
                  to="/tasks"
                  className={`${subItemClass} flex-col !items-start gap-0.5`}
                >
                  <span className="text-white/80">{v.applicant}</span>
                  <span className="text-[10px] text-white/40">{v.title} — {v.source}</span>
                </Link>
              ))}
            </div>
          </ExpandableSection>

          <a href="#" className={navItemWithChevron}>
            <User className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
            <span className="flex-1">Contacts</span>
            <ChevronRight className="h-3.5 w-3.5 text-white/40" strokeWidth={1.5} />
          </a>

          <a href="#" className={navItemClass}>
            <Calendar className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
            <span>Calendar</span>
          </a>

          <a href="#" className={navItemClass}>
            <Calendar className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
            <span>Calendar</span>
          </a>

          {/* Reports Section - Expandable */}
          <button
            onClick={() => toggleSection("reports")}
            className={navItemWithChevron}
          >
            <BarChart3 className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
            <span className="flex-1 text-left">Reports</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-white/40 transition-transform duration-200 ${
                isExpanded("reports") ? "" : "-rotate-90"
              }`}
              strokeWidth={1.5}
            />
          </button>
          <ExpandableSection isOpen={isExpanded("reports")}>
            <div className="ml-6 flex flex-col gap-1">
              <Link
                to="/reporting"
                className={
                  location.pathname === "/reporting" ? activeSubItem : subItemClass
                }
              >
                Certifications
              </Link>
              <a href="#" className={subItemClass}>
                Performance
              </a>
            </div>
          </ExpandableSection>

          {/* Affordable Section - Expandable */}
          <button
            onClick={() => toggleSection("affordable")}
            className={navItemWithChevron}
          >
            <FileText className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
            <span className="flex-1 text-left">Affordable</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-white/40 transition-transform duration-200 ${
                isExpanded("affordable") ? "" : "-rotate-90"
              }`}
              strokeWidth={1.5}
            />
          </button>
          <ExpandableSection isOpen={isExpanded("affordable")}>
            <div className="ml-6 flex flex-col gap-1">
              <Link
                to="/"
                className={location.pathname === "/" ? activeSubItem : subItemClass}
              >
                Certifications
              </Link>
              <Link
                to="/compliance-review"
                className={
                  location.pathname === "/compliance-review"
                    ? activeSubItem
                    : subItemClass
                }
              >
                Compliance Review
              </Link>
              <a href="#" className={subItemClass}>
                Leasing
              </a>
              <a href="#" className={subItemClass}>
                Compliance Manager
              </a>
              <a
                href="#"
                className={`${subItemClass} flex items-center gap-1.5`}
              >
                <Send className="h-3.5 w-3.5 flex-shrink-0" strokeWidth={1.5} />
                <span>TRACS Submissions</span>
              </a>
              <a
                href="#"
                className={`${subItemClass} flex items-center gap-1.5`}
              >
                <Landmark className="h-3.5 w-3.5 flex-shrink-0" strokeWidth={1.5} />
                <span>HAP Vouchers</span>
              </a>
              <a
                href="#"
                className={`${subItemClass} flex items-center gap-1.5`}
              >
                <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0" strokeWidth={1.5} />
                <span>EIV Monitoring</span>
              </a>
            </div>
          </ExpandableSection>

          <a href="#" className={navItemClass}>
            <Building2 className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
            <span>Communities</span>
          </a>

          <a href="#" className={navItemClass}>
            <BookOpen className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
            <span>Knowledge</span>
          </a>

          <a href="#" className={navItemClass}>
            <Users className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
            <span>Users</span>
          </a>

          <a href="#" className={navItemClass}>
            <HomeIcon className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
            <span>Units</span>
          </a>

          <a href="#" className={navItemWithChevron}>
            <Phone className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
            <span className="flex-1">Phone</span>
            <ChevronRight className="h-3.5 w-3.5 text-white/40" strokeWidth={1.5} />
          </a>

          <a href="#" className={navItemWithChevron}>
            <FileText className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
            <span className="flex-1">Onboarding</span>
            <ChevronRight className="h-3.5 w-3.5 text-white/40" strokeWidth={1.5} />
          </a>

          <a href="#" className={navItemClass}>
            <GraduationCap className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
            <span>Training</span>
          </a>

          <a href="#" className={navItemWithChevron}>
            <Settings className="h-4 w-4 flex-shrink-0" strokeWidth={1.5} />
            <span className="flex-1">Settings</span>
            <ChevronRight className="h-3.5 w-3.5 text-white/40" strokeWidth={1.5} />
          </a>
        </div>
      </nav>

      {/* Bottom bar */}
      <div className="flex items-center justify-center gap-2 px-4 py-4">
        <button className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white text-white/60 hover:text-white">
          <Headphones className="h-4 w-4" strokeWidth={1.5} />
          <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-green-500 border border-black" />
        </button>
        <button className="flex h-8 w-8 items-center justify-center rounded-full border border-white/60 text-white/60 hover:text-white">
          <span className="text-lg">?</span>
        </button>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#5627ba] text-[10px] font-medium text-white">
          MM
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
