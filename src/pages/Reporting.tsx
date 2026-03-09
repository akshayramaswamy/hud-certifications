import { useState, useEffect } from "react";
import DashboardLayout from "@/layouts/DashboardLayout";
import {
  ChevronDown,
  Info,
  Download,
  Filter,
  Calendar,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Tab types
type TabId = "overview" | "decision-time" | "properties" | "agents" | "certifications";

// Mock data for the overview stats
const overviewStats = {
  certificationsStarted: { value: 2876, previous: 4195, trend: -31.4 },
  certificationsSubmitted: { value: 1443, percentage: 50.2, trend: 8.3 },
  inProgress: { value: 192, percentage: 13.3, trend: -2.1 },
  tracsAccepted: { value: 865, percentage: 59.9, trend: 12.5 },
  tracsErrors: { value: 278, percentage: 19.3, trend: -5.2 },
  avgDecisionTime: { value: 1.9, unit: "days", hours: 10.7, trend: -15.3 },
  submissionTime: { value: 4.1, unit: "hrs", trend: -8.2 },
  decisionTime: { value: 1.9, unit: "days", trend: -12.1 },
  totalTimeToDecision: { value: 2.1, unit: "days", trend: -10.5 },
  totalMonthlyHAP: { value: 187420, trend: 3.2 },
  avgTTP: { value: 812, trend: -1.4 },
  tracsAcceptanceRate: { value: 94.7, trend: 2.1 },
  tracsErrorRate: { value: 5.3, trend: -2.1 },
};

// Certification status data for pie chart (Section 8 PBRA)
const certificationStatusData = [
  { label: "TRACS Accepted", value: 865, percentage: 64.8, color: "#22c55e" },
  { label: "TRACS Pending", value: 192, percentage: 14.4, color: "#f59e0b" },
  { label: "TRACS Error", value: 278, percentage: 20.8, color: "#ef4444" },
];

// TRACS error reasons data (Section 8 PBRA)
const denialReasonsData = [
  { label: "TTP Calculation Error", value: 125, percentage: 45, color: "#f97316" },
  { label: "Missing EIV Consent", value: 98, percentage: 35.3, color: "#ef4444" },
  { label: "Late Submission (> 60d)", value: 55, percentage: 19.7, color: "#8b5cf6" },
];

// Decision time trend data (mock)
const decisionTimeTrend = [
  { date: "Oct 01", decisionTime: 42, businessHours: 12 },
  { date: "Oct 02", decisionTime: 58, businessHours: 16 },
  { date: "Oct 03", decisionTime: 62, businessHours: 13 },
  { date: "Oct 04", decisionTime: 70, businessHours: 15 },
  { date: "Oct 05", decisionTime: 38, businessHours: 5 },
  { date: "Oct 06", decisionTime: 54, businessHours: 14 },
  { date: "Oct 07", decisionTime: 45, businessHours: 13 },
  { date: "Oct 08", decisionTime: 52, businessHours: 16 },
];

// Daily certifications data
const dailyCertificationsData = [
  { date: "Oct 01", submitted: 48, approved: 32, denied: 8 },
  { date: "Oct 02", submitted: 52, approved: 38, denied: 12 },
  { date: "Oct 03", submitted: 45, approved: 28, denied: 15 },
  { date: "Oct 04", submitted: 61, approved: 42, denied: 11 },
  { date: "Oct 05", submitted: 38, approved: 25, denied: 9 },
  { date: "Oct 06", submitted: 22, approved: 15, denied: 4 },
  { date: "Oct 07", submitted: 18, approved: 12, denied: 3 },
  { date: "Oct 08", submitted: 55, approved: 35, denied: 14 },
  { date: "Oct 09", submitted: 58, approved: 41, denied: 10 },
  { date: "Oct 10", submitted: 63, approved: 45, denied: 12 },
  { date: "Oct 11", submitted: 49, approved: 33, denied: 11 },
  { date: "Oct 12", submitted: 42, approved: 28, denied: 8 },
  { date: "Oct 13", submitted: 20, approved: 14, denied: 4 },
  { date: "Oct 14", submitted: 15, approved: 10, denied: 3 },
  { date: "Oct 15", submitted: 54, approved: 36, denied: 13 },
  { date: "Oct 16", submitted: 59, approved: 42, denied: 11 },
  { date: "Oct 17", submitted: 51, approved: 35, denied: 10 },
  { date: "Oct 18", submitted: 47, approved: 31, denied: 12 },
  { date: "Oct 19", submitted: 56, approved: 38, denied: 14 },
  { date: "Oct 20", submitted: 24, approved: 18, denied: 4 },
  { date: "Oct 21", submitted: 19, approved: 13, denied: 4 },
  { date: "Oct 22", submitted: 52, approved: 36, denied: 11 },
  { date: "Oct 23", submitted: 61, approved: 44, denied: 13 },
  { date: "Oct 24", submitted: 58, approved: 40, denied: 12 },
  { date: "Oct 25", submitted: 50, approved: 34, denied: 11 },
  { date: "Oct 26", submitted: 44, approved: 29, denied: 10 },
  { date: "Oct 27", submitted: 21, approved: 15, denied: 4 },
  { date: "Oct 28", submitted: 17, approved: 12, denied: 3 },
  { date: "Oct 29", submitted: 53, approved: 37, denied: 11 },
  { date: "Oct 30", submitted: 57, approved: 41, denied: 10 },
  { date: "Oct 31", submitted: 48, approved: 33, denied: 9 },
];

// Properties data
const propertiesData = [
  { name: "1401 Joyce on Pentagon Row", submitted: 5, submittedPct: "10%", approved: 4, approvedPct: "80%", denied: 0, deniedPct: "0%" },
  { name: "Osprey", submitted: 29, submittedPct: "45.3%", approved: 12, approvedPct: "41.4%", denied: 15, deniedPct: "51.7%" },
  { name: "Drexel Collective", submitted: 21, submittedPct: "47.7%", approved: 8, approvedPct: "38.1%", denied: 8, deniedPct: "38.1%" },
  { name: "Westerly", submitted: 19, submittedPct: "45.2%", approved: 7, approvedPct: "36.8%", denied: 7, deniedPct: "36.8%" },
  { name: "Skyhouse South", submitted: 21, submittedPct: "55.3%", approved: 8, approvedPct: "38.1%", denied: 8, deniedPct: "38.1%" },
  { name: "The Bishop", submitted: 17, submittedPct: "44.7%", approved: 10, approvedPct: "58.8%", denied: 5, deniedPct: "29.4%" },
  { name: "Indie Deep Ellum", submitted: 19, submittedPct: "52.8%", approved: 11, approvedPct: "57.9%", denied: 8, deniedPct: "42.1%" },
  { name: "Crest at Parc Central", submitted: 16, submittedPct: "44.4%", approved: 4, approvedPct: "25%", denied: 7, deniedPct: "43.8%" },
  { name: "Pacific Place", submitted: 23, submittedPct: "63.9%", approved: 14, approvedPct: "60.9%", denied: 4, deniedPct: "17.4%" },
  { name: "Luna Upper Westside", submitted: 20, submittedPct: "71.4%", approved: 5, approvedPct: "25%", denied: 10, deniedPct: "50%" },
];

// Agents data
const agentsData = [
  { name: "Ingrid Rodriguez", email: "irodriguez@eqr.com", approved: 88, denied: 49, total: 137, rate: "64.2%" },
  { name: "Doug Burbidge", email: "dburbidge@eqr.com", approved: 102, denied: 31, total: 133, rate: "76.7%" },
  { name: "Luisa Chaves Bedoya", email: "lchavesbedoya@eqr.com", approved: 92, denied: 29, total: 121, rate: "76%" },
  { name: "Kellen Maggard", email: "kmaggard@eqr.com", approved: 79, denied: 24, total: 103, rate: "76.7%" },
  { name: "Lucas Nguyen", email: "lnguyen2@eqr.com", approved: 72, denied: 21, total: 93, rate: "77.4%" },
  { name: "Denali Madison", email: "dmadison@eqr.com", approved: 74, denied: 10, total: 84, rate: "88.1%" },
  { name: "Ryan Desrochers", email: "rdesrochers@eqr.com", approved: 59, denied: 18, total: 77, rate: "76.6%" },
  { name: "Jasmine Hammond", email: "jhammond1@eqr.com", approved: 58, denied: 12, total: 70, rate: "82.9%" },
  { name: "Laura Vargas", email: "lvargas2@eqr.com", approved: 33, denied: 32, total: 65, rate: "50.8%" },
  { name: "Clara Fay", email: "cfay@eqr.com", approved: 47, denied: 17, total: 64, rate: "73.4%" },
];

// Animated Donut Chart Component - CSS-based smooth animation
const AnimatedDonutChart = ({ 
  data, 
  size = 200,
  strokeWidth = 24,
}: { 
  data: typeof certificationStatusData; 
  size?: number;
  strokeWidth?: number;
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;

  useEffect(() => {
    // Trigger animation after mount
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);

  let accumulatedPercentage = 0;

  return (
    <div className="relative">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          opacity={0.3}
        />
        
        {/* Data segments - each animated with CSS */}
        {data.map((item, index) => {
          const percentage = item.value / total;
          const segmentLength = circumference * percentage;
          const offset = circumference * (1 - accumulatedPercentage);
          const gapLength = circumference - segmentLength;
          accumulatedPercentage += percentage;

          return (
            <circle
              key={index}
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={item.color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              style={{
                strokeDasharray: `${isVisible ? segmentLength : 0} ${gapLength}`,
                strokeDashoffset: offset,
                transition: `stroke-dasharray 1.2s cubic-bezier(0.4, 0, 0.2, 1) ${index * 0.15}s`,
                filter: `drop-shadow(0 2px 4px ${item.color}40)`,
              }}
            />
          );
        })}
      </svg>
      
      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-foreground">
          {total.toLocaleString()}
        </span>
        <span className="text-xs text-muted-foreground">Total</span>
      </div>
    </div>
  );
};

// Animated Bar Chart Component - CSS-based smooth animation
const AnimatedBarChart = ({ 
  data,
  height = 280,
}: { 
  data: typeof dailyCertificationsData;
  height?: number;
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const maxValue = Math.max(...data.map(d => d.submitted));

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const getBarHeight = (value: number) => {
    return isVisible ? (value / maxValue) * (height - 60) : 0;
  };

  return (
    <div className="relative w-full" style={{ height }}>
      {/* Y-axis labels */}
      <div className="absolute left-0 top-0 bottom-[40px] w-10 flex flex-col justify-between text-xs text-muted-foreground">
        <span>{maxValue}</span>
        <span>{Math.round(maxValue * 0.75)}</span>
        <span>{Math.round(maxValue * 0.5)}</span>
        <span>{Math.round(maxValue * 0.25)}</span>
        <span>0</span>
      </div>
      
      {/* Grid lines */}
      <div className="absolute left-12 right-0 top-0 bottom-[40px]">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="absolute left-0 right-0 border-t border-border/50"
            style={{ top: `${i * 25}%` }}
          />
        ))}
      </div>
      
      {/* Bars */}
      <div className="absolute left-12 right-0 top-0 bottom-[40px] flex items-end">
        {data.map((item, index) => (
          <div
            key={index}
            className="flex-1 flex flex-col items-center justify-end gap-0.5 px-0.5"
            style={{ minWidth: 0 }}
          >
            {/* Stacked bars with staggered CSS animation */}
            <div className="w-full flex flex-col items-center gap-0.5">
              {/* Denied */}
              <div
                className="w-full max-w-[12px] rounded-t bg-red-500"
                style={{ 
                  height: getBarHeight(item.denied),
                  opacity: isVisible ? 1 : 0,
                  transition: `height 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) ${index * 20}ms, opacity 0.3s ease ${index * 20}ms`,
                }}
              />
              {/* Approved */}
              <div
                className="w-full max-w-[12px] bg-green-500"
                style={{ 
                  height: getBarHeight(item.approved),
                  opacity: isVisible ? 1 : 0,
                  transition: `height 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) ${index * 20}ms, opacity 0.3s ease ${index * 20}ms`,
                }}
              />
              {/* Submitted base (remaining) */}
              <div
                className="w-full max-w-[12px] rounded-b bg-blue-500"
                style={{ 
                  height: getBarHeight(item.submitted - item.approved - item.denied),
                  opacity: isVisible ? 1 : 0,
                  transition: `height 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) ${index * 20}ms, opacity 0.3s ease ${index * 20}ms`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
      
      {/* X-axis labels */}
      <div className="absolute left-12 right-0 bottom-0 h-[40px] flex justify-between px-1">
        {data.filter((_, i) => i % 5 === 0).map((item, index) => (
          <div
            key={index}
            className="text-xs text-muted-foreground pt-2"
          >
            {item.date.split(' ')[1]}
          </div>
        ))}
      </div>
    </div>
  );
};

// Animated Line Chart Component - CSS-based smooth animation using stroke-dashoffset
const AnimatedLineChart = ({ data }: { data: typeof decisionTimeTrend }) => {
  const [isVisible, setIsVisible] = useState(false);
  const maxValue = 80;
  const height = 300;
  const width = 800;
  const padding = 50;

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const getY = (value: number) => height - padding - ((value / maxValue) * (height - 2 * padding));
  const getX = (index: number) => padding + (index / (data.length - 1)) * (width - 2 * padding);

  // Create full path
  const createPath = (values: number[]) => {
    return values
      .map((v, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(v)}`)
      .join(' ');
  };

  // Area fill path
  const createAreaPath = (values: number[]) => {
    const linePath = values
      .map((v, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(v)}`)
      .join(' ');
    return `${linePath} L ${getX(values.length - 1)} ${height - padding} L ${getX(0)} ${height - padding} Z`;
  };

  const decisionTimePath = createPath(data.map(d => d.decisionTime));
  const businessHoursPath = createPath(data.map(d => d.businessHours));
  
  // Calculate path length for stroke-dasharray animation
  const pathLength = 1200; // Approximate length

  return (
    <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
      {/* Gradient definitions */}
      <defs>
        <linearGradient id="blueGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="greenGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#22c55e" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Grid lines */}
      {[0, 20, 40, 60, 80].map(value => (
        <g key={value}>
          <line
            x1={padding}
            y1={getY(value)}
            x2={width - padding}
            y2={getY(value)}
            stroke="#e5e7eb"
            strokeDasharray="4,4"
            opacity={0.5}
          />
          <text 
            x={padding - 12} 
            y={getY(value) + 4} 
            textAnchor="end" 
            className="text-xs fill-muted-foreground"
            style={{ fontSize: '11px' }}
          >
            {value}h
          </text>
        </g>
      ))}

      {/* X-axis labels */}
      {data.map((d, i) => (
        <text 
          key={d.date} 
          x={getX(i)} 
          y={height - 15} 
          textAnchor="middle" 
          className="text-xs fill-muted-foreground"
          style={{ fontSize: '11px' }}
        >
          {d.date.split(' ')[1]}
        </text>
      ))}

      {/* Area fills with fade-in */}
      <path 
        d={createAreaPath(data.map(d => d.decisionTime))} 
        fill="url(#blueGradient)"
        style={{
          opacity: isVisible ? 1 : 0,
          transition: 'opacity 1s ease-out 0.8s',
        }}
      />
      <path 
        d={createAreaPath(data.map(d => d.businessHours))} 
        fill="url(#greenGradient)"
        style={{
          opacity: isVisible ? 1 : 0,
          transition: 'opacity 1s ease-out 0.8s',
        }}
      />

      {/* Lines with stroke-dashoffset animation */}
      <path 
        d={decisionTimePath} 
        fill="none" 
        stroke="#3b82f6" 
        strokeWidth={3} 
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ 
          strokeDasharray: pathLength,
          strokeDashoffset: isVisible ? 0 : pathLength,
          transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)',
          filter: 'drop-shadow(0 2px 4px rgba(59, 130, 246, 0.3))',
        }}
      />
      <path 
        d={businessHoursPath} 
        fill="none" 
        stroke="#22c55e" 
        strokeWidth={3} 
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ 
          strokeDasharray: pathLength,
          strokeDashoffset: isVisible ? 0 : pathLength,
          transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1) 0.2s',
          filter: 'drop-shadow(0 2px 4px rgba(34, 197, 94, 0.3))',
        }}
      />

      {/* Points with staggered fade-in */}
      {data.map((d, i) => (
        <g 
          key={i} 
          style={{ 
            opacity: isVisible ? 1 : 0, 
            transform: isVisible ? 'scale(1)' : 'scale(0)',
            transformOrigin: `${getX(i)}px ${getY(d.decisionTime)}px`,
            transition: `opacity 0.3s ease-out ${0.8 + i * 0.1}s, transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) ${0.8 + i * 0.1}s`,
          }}
        >
          <circle 
            cx={getX(i)} 
            cy={getY(d.decisionTime)} 
            r={5} 
            fill="#fff" 
            stroke="#3b82f6" 
            strokeWidth={2}
          />
          <circle 
            cx={getX(i)} 
            cy={getY(d.businessHours)} 
            r={5} 
            fill="#fff" 
            stroke="#22c55e" 
            strokeWidth={2}
          />
        </g>
      ))}
    </svg>
  );
};

const Reporting = () => {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [selectedPortfolio, setSelectedPortfolio] = useState("Equity Residential");
  const [selectedProperty, setSelectedProperty] = useState("All Properties");
  const [dateRange, setDateRange] = useState("10/01/2025 - 10/31/2025");

  const tabs: { id: TabId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "decision-time", label: "TRACS Timing" },
    { id: "properties", label: "Properties" },
    { id: "agents", label: "Agents" },
    { id: "certifications", label: "Section 8 PBRA" },
  ];

  return (
    <DashboardLayout>
      <div className="flex min-h-screen flex-col bg-background">
        {/* Header with Tabs and Filters */}
        <div className="border-b border-border bg-background px-6 pt-4">
          {/* Tabs Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 py-2 text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                  {activeTab === tab.id && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
                  )}
                </button>
              ))}
            </div>

            {/* Filters */}
            <div className="flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
                    {selectedPortfolio}
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setSelectedPortfolio("Equity Residential")}>
                    Equity Residential
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedPortfolio("All Portfolios")}>
                    All Portfolios
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
                    {selectedProperty}
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setSelectedProperty("All Properties")}>
                    All Properties
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedProperty("Riverside Commons")}>
                    Riverside Commons
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <button className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
                <Calendar className="h-4 w-4" />
                {dateRange}
              </button>

              <button className="flex h-8 w-8 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted">
                <Filter className="h-4 w-4 text-foreground" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          {activeTab === "overview" && <OverviewTab />}
          {activeTab === "decision-time" && <DecisionTimeTab />}
          {activeTab === "properties" && <PropertiesTab />}
          {activeTab === "agents" && <AgentsTab />}
          {activeTab === "certifications" && <CertificationsTab />}
        </div>
      </div>
    </DashboardLayout>
  );
};

// Overview Tab
const OverviewTab = () => {
  return (
    <div className="space-y-6">
      {/* Top Stats Row — Section 8 PBRA metrics */}
      <div className="grid grid-cols-6 gap-4">
        <StatCard
          label="Certifications Started"
          value={overviewStats.certificationsStarted.value.toLocaleString()}
          subValue={`vs ${overviewStats.certificationsStarted.previous.toLocaleString()}`}
          trend={overviewStats.certificationsStarted.trend}
        />
        <StatCard
          label="Submitted to TRACS"
          value={overviewStats.certificationsSubmitted.value.toLocaleString()}
          subValue={`${overviewStats.certificationsSubmitted.percentage}% rate`}
          trend={overviewStats.certificationsSubmitted.trend}
          hasInfo
        />
        <StatCard
          label="TRACS Pending"
          value={overviewStats.inProgress.value.toLocaleString()}
          subValue={`${overviewStats.inProgress.percentage}%`}
          trend={overviewStats.inProgress.trend}
          hasInfo
        />
        <StatCard
          label="TRACS Accepted"
          value={overviewStats.tracsAccepted.value.toLocaleString()}
          subValue={`${overviewStats.tracsAccepted.percentage}%`}
          trend={overviewStats.tracsAccepted.trend}
          trendPositive
          hasInfo
        />
        <StatCard
          label="TRACS Errors"
          value={overviewStats.tracsErrors.value.toLocaleString()}
          subValue={`${overviewStats.tracsErrors.percentage}%`}
          trend={overviewStats.tracsErrors.trend}
          hasInfo
        />
        <StatCard
          label="Avg Review Time"
          value={`${overviewStats.avgDecisionTime.value} ${overviewStats.avgDecisionTime.unit}`}
          subValue={`${overviewStats.avgDecisionTime.hours} hrs`}
          trend={overviewStats.avgDecisionTime.trend}
          trendPositive
          hasInfo
        />
      </div>

      {/* Second Stats Row — HAP / TTP / TRACS rates */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          label="Total Monthly HAP"
          value={`$${overviewStats.totalMonthlyHAP.value.toLocaleString()}`}
          trend={overviewStats.totalMonthlyHAP.trend}
          trendPositive
          hasInfo
        />
        <StatCard
          label="Average TTP"
          value={`$${overviewStats.avgTTP.value}`}
          trend={overviewStats.avgTTP.trend}
          hasInfo
        />
        <StatCard
          label="TRACS Acceptance Rate"
          value={`${overviewStats.tracsAcceptanceRate.value}%`}
          trend={overviewStats.tracsAcceptanceRate.trend}
          trendPositive
          hasInfo
        />
        <StatCard
          label="TRACS Error Rate"
          value={`${overviewStats.tracsErrorRate.value}%`}
          trend={overviewStats.tracsErrorRate.trend}
          hasInfo
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-2 gap-6">
        {/* TRACS Submission Status */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-base font-semibold text-foreground">TRACS Submission Status</h3>
            <Info className="h-4 w-4 text-muted-foreground cursor-help" />
          </div>
          <div className="flex items-center justify-center py-4">
            <AnimatedDonutChart data={certificationStatusData} size={220} />
          </div>
          <div className="mt-6 space-y-3">
            {certificationStatusData.map((item) => (
              <div key={item.label} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div 
                    className="h-3 w-3 rounded-full" 
                    style={{ backgroundColor: item.color, boxShadow: `0 0 8px ${item.color}40` }} 
                  />
                  <span className="text-muted-foreground">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">{item.value.toLocaleString()}</span>
                  <span className="text-muted-foreground">({item.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* TRACS Error Reasons */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-base font-semibold text-foreground">TRACS Error Reasons</h3>
            <Info className="h-4 w-4 text-muted-foreground cursor-help" />
          </div>
          <div className="flex items-center justify-center py-4">
            <AnimatedDonutChart data={denialReasonsData} size={220} />
          </div>
          <div className="mt-6 space-y-3">
            {denialReasonsData.map((item) => (
              <div key={item.label} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <div 
                    className="h-3 w-3 rounded-full" 
                    style={{ backgroundColor: item.color, boxShadow: `0 0 8px ${item.color}40` }} 
                  />
                  <span className="text-muted-foreground">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground">{item.value}</span>
                  <span className="text-muted-foreground">({item.percentage}%)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Daily Section 8 PBRA Certifications */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-semibold text-foreground">Daily Section 8 PBRA Certifications</h3>
            <Info className="h-4 w-4 text-muted-foreground cursor-help" />
          </div>
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-blue-500" style={{ boxShadow: '0 0 8px rgba(59, 130, 246, 0.4)' }} />
              <span className="text-muted-foreground">Submitted to TRACS</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-green-500" style={{ boxShadow: '0 0 8px rgba(34, 197, 94, 0.4)' }} />
              <span className="text-muted-foreground">TRACS Accepted</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full bg-red-500" style={{ boxShadow: '0 0 8px rgba(239, 68, 68, 0.4)' }} />
              <span className="text-muted-foreground">TRACS Error</span>
            </div>
          </div>
        </div>
        <AnimatedBarChart data={dailyCertificationsData} height={300} />
      </div>
    </div>
  );
};

// TRACS Timing Tab
const DecisionTimeTab = () => {
  return (
    <div className="space-y-6">
      {/* Top Stats Row */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard
          label="TRACS Review Time"
          value="1.9 days"
          trend={-12.1}
          trendPositive
          hasInfo
        />
        <StatCard
          label="Review Time (Business Hours)"
          value="10.7 hrs"
          trend={-8.5}
          trendPositive
          hasInfo
        />
        <StatCard
          label="Peak Submission Time"
          value="Friday"
          subValue="4:00 PM"
          hasInfo
        />
      </div>

      {/* TRACS Timing Trend Chart */}
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-semibold text-foreground">TRACS Submission Timing Trend</h3>
            <Info className="h-4 w-4 text-muted-foreground cursor-help" />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
                Average
                <ChevronDown className="h-4 w-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Average</DropdownMenuItem>
              <DropdownMenuItem>Median</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <AnimatedLineChart data={decisionTimeTrend} />

        {/* Legend */}
        <div className="mt-6 flex items-center justify-center gap-8 text-sm">
          <div className="flex items-center gap-2">
            <div className="h-1 w-6 rounded-full bg-blue-500" />
            <span className="text-muted-foreground">TRACS Review Time</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-1 w-6 rounded-full bg-green-500" />
            <span className="text-muted-foreground">Review Time (Business Hours)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// Properties Tab
const PropertiesTab = () => {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h3 className="text-base font-semibold text-foreground">Property Segmentation</h3>
          <button className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
            <Download className="h-4 w-4" />
            Download
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-6 py-3 text-left font-medium text-muted-foreground">Property Name</th>
                <th className="px-6 py-3 text-left font-medium text-muted-foreground">Submitted</th>
                <th className="px-6 py-3 text-left font-medium text-muted-foreground">Submitted %</th>
                <th className="px-6 py-3 text-left font-medium text-muted-foreground">Approved</th>
                <th className="px-6 py-3 text-left font-medium text-muted-foreground">Approved %</th>
                <th className="px-6 py-3 text-left font-medium text-muted-foreground">Denied</th>
                <th className="px-6 py-3 text-left font-medium text-muted-foreground">Denied %</th>
              </tr>
            </thead>
            <tbody>
              {propertiesData.map((property, idx) => (
                <tr 
                  key={idx} 
                  className="border-b border-border last:border-b-0 transition-colors hover:bg-muted/20"
                >
                  <td className="px-6 py-4 font-medium text-foreground">{property.name}</td>
                  <td className="px-6 py-4 text-foreground">{property.submitted}</td>
                  <td className="px-6 py-4 text-foreground">{property.submittedPct}</td>
                  <td className="px-6 py-4 text-green-600 font-medium">{property.approved}</td>
                  <td className="px-6 py-4 text-green-600">{property.approvedPct}</td>
                  <td className="px-6 py-4 text-red-600 font-medium">{property.denied}</td>
                  <td className="px-6 py-4 text-red-600">{property.deniedPct}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Agents Tab
const AgentsTab = () => {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h3 className="text-base font-semibold text-foreground">Agent Segmentation</h3>
          <button className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted">
            <Download className="h-4 w-4" />
            Download
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-6 py-3 text-left font-medium text-muted-foreground">Agent Name</th>
                <th className="px-6 py-3 text-left font-medium text-muted-foreground">Email</th>
                <th className="px-6 py-3 text-left font-medium text-muted-foreground">Approved</th>
                <th className="px-6 py-3 text-left font-medium text-muted-foreground">Denied</th>
                <th className="px-6 py-3 text-left font-medium text-muted-foreground">Total</th>
                <th className="px-6 py-3 text-left font-medium text-muted-foreground">Approval Rate</th>
              </tr>
            </thead>
            <tbody>
              {agentsData.map((agent, idx) => (
                <tr 
                  key={idx} 
                  className="border-b border-border last:border-b-0 transition-colors hover:bg-muted/20"
                >
                  <td className="px-6 py-4 font-medium text-foreground">{agent.name}</td>
                  <td className="px-6 py-4 text-muted-foreground">{agent.email}</td>
                  <td className="px-6 py-4 text-green-600 font-medium">{agent.approved}</td>
                  <td className="px-6 py-4 text-red-600 font-medium">{agent.denied}</td>
                  <td className="px-6 py-4 text-foreground font-medium">{agent.total}</td>
                  <td className="px-6 py-4">
                    <span className={`font-medium ${
                      parseFloat(agent.rate) >= 75 ? 'text-green-600' : 
                      parseFloat(agent.rate) >= 60 ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {agent.rate}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Section 8 PBRA Tab
const CertificationsTab = () => {
  return (
    <div className="flex h-[400px] items-center justify-center rounded-xl border border-border bg-card shadow-sm">
      <div className="text-center">
        <div className="mb-4 text-4xl">📋</div>
        <p className="text-lg font-medium text-foreground">Section 8 PBRA Certification List</p>
        <p className="text-muted-foreground">HAP contract detail and TRACS history coming soon...</p>
      </div>
    </div>
  );
};

// Stat Card Component - clean, no number animation
const StatCard = ({
  label,
  value,
  subValue,
  trend,
  trendPositive,
  hasInfo,
}: {
  label: string;
  value: string;
  subValue?: string;
  trend?: number;
  trendPositive?: boolean;
  hasInfo?: boolean;
}) => {
  const showTrendUp = trend !== undefined && ((trend > 0 && trendPositive) || (trend < 0 && !trendPositive));
  const showTrendDown = trend !== undefined && ((trend < 0 && trendPositive) || (trend > 0 && !trendPositive));

  return (
    <div className="group rounded-xl border border-border bg-card p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:border-primary/20">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        {hasInfo && <Info className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 cursor-help" />}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold text-foreground">{value}</span>
        {subValue && <span className="text-sm text-muted-foreground">{subValue}</span>}
      </div>
      {trend !== undefined && (
        <div className={`mt-2 flex items-center gap-1 text-xs font-medium ${
          (trend < 0 && trendPositive) || (trend > 0 && !trendPositive) 
            ? 'text-green-600' 
            : trend === 0 
              ? 'text-muted-foreground' 
              : 'text-red-600'
        }`}>
          {showTrendUp ? (
            <TrendingDown className="h-3 w-3" />
          ) : showTrendDown ? (
            <TrendingUp className="h-3 w-3" />
          ) : trend > 0 ? (
            <TrendingUp className="h-3 w-3" />
          ) : (
            <TrendingDown className="h-3 w-3" />
          )}
          <span>{Math.abs(trend).toFixed(1)}% vs last period</span>
        </div>
      )}
    </div>
  );
};

export default Reporting;
