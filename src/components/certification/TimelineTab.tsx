import { useState } from "react";
import {
  Plus,
  Clock,
  Mail,
  FileText,
  Check,
  AlertCircle,
  Users,
  MessageSquare,
  ExternalLink,
} from "lucide-react";

interface TimelineEvent {
  id: string;
  timestamp: string;
  title: string;
  description?: string;
  category: 
    | "agent-notes"
    | "document-uploads"
    | "application-updates"
    | "approvals"
    | "conditional-approvals"
    | "follow-up"
    | "screening-checks"
    | "info-requests"
    | "application-tasks"
    | "background-verification";
  applicant?: string;
  icon: React.ElementType;
}

// Mock timeline events for recertification context
const timelineEvents: TimelineEvent[] = [
  {
    id: "1",
    timestamp: "Today 2:30 PM",
    title: "Additional pay stubs requested",
    description: "Requested 3 additional pay stubs from Riccardo Garcia to complete income verification.",
    category: "info-requests",
    applicant: "Riccardo Garcia",
    icon: FileText,
  },
  {
    id: "2",
    timestamp: "Today 11:00 AM",
    title: "Third-party verification task created",
    description: "VOE request initiated for City of Philadelphia employer verification.",
    category: "application-tasks",
    icon: ExternalLink,
  },
  {
    id: "4",
    timestamp: "Jan 29, 2:37 PM",
    title: "Recertification Submitted",
    description: "Maria Garcia has submitted her portion of the annual recertification.",
    category: "application-updates",
    applicant: "Maria Garcia",
    icon: Check,
  },
  {
    id: "5",
    timestamp: "Jan 29, 1:45 PM",
    title: "Recertification Submitted",
    description: "Riccardo Garcia has submitted his portion of the annual recertification.",
    category: "application-updates",
    applicant: "Riccardo Garcia",
    icon: Check,
  },
  {
    id: "6",
    timestamp: "Jan 28, 10:00 AM",
    title: "Recertification Started",
    description: "Maria Garcia began the recertification process.",
    category: "application-updates",
    applicant: "Maria Garcia",
    icon: Users,
  },
  {
    id: "7",
    timestamp: "Jan 28, 9:30 AM",
    title: "Recertification Started",
    description: "Riccardo Garcia began the recertification process.",
    category: "application-updates",
    applicant: "Riccardo Garcia",
    icon: Users,
  },
  {
    id: "8",
    timestamp: "Jan 15, 2025",
    title: "60-day notice sent",
    description: "Automated 60-day recertification reminder sent via email.",
    category: "follow-up",
    icon: Mail,
  },
  {
    id: "9",
    timestamp: "Dec 1, 2024",
    title: "90-day notice sent",
    description: "Automated 90-day recertification reminder sent via SMS.",
    category: "follow-up",
    icon: MessageSquare,
  },
  {
    id: "10",
    timestamp: "Nov 1, 2024",
    title: "120-day notice sent",
    description: "Automated 120-day recertification reminder sent via email and SMS.",
    category: "follow-up",
    icon: Mail,
  },
];

const filterOptions = [
  { id: "agent-notes", label: "Agent Notes", checked: true },
  { id: "document-uploads", label: "Document Uploads", checked: true },
  { id: "application-updates", label: "Application Updates", checked: true },
  { id: "approvals", label: "Approvals", checked: true },
  { id: "conditional-approvals", label: "Conditional Approvals", checked: true },
  { id: "follow-up", label: "Follow-up", checked: true },
  { id: "screening-checks", label: "Screening Checks", checked: true },
  { id: "info-requests", label: "Info Requests", checked: true },
  { id: "application-tasks", label: "Application Tasks", checked: true },
  { id: "background-verification", label: "Background Verification", checked: true },
];

const getCategoryColor = (category: TimelineEvent["category"]) => {
  switch (category) {
    case "agent-notes":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "document-uploads":
      return "bg-purple-100 text-purple-700 border-purple-200";
    case "application-updates":
      return "bg-green-100 text-green-700 border-green-200";
    case "approvals":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "conditional-approvals":
      return "bg-amber-100 text-amber-700 border-amber-200";
    case "follow-up":
      return "bg-orange-100 text-orange-700 border-orange-200";
    case "screening-checks":
      return "bg-cyan-100 text-cyan-700 border-cyan-200";
    case "info-requests":
      return "bg-rose-100 text-rose-700 border-rose-200";
    case "application-tasks":
      return "bg-indigo-100 text-indigo-700 border-indigo-200";
    case "background-verification":
      return "bg-slate-100 text-slate-700 border-slate-200";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
};

const getCategoryLabel = (category: TimelineEvent["category"]) => {
  return filterOptions.find((f) => f.id === category)?.label || category;
};

const TimelineTab = () => {
  const [filters, setFilters] = useState(filterOptions);

  const toggleFilter = (id: string) => {
    setFilters(
      filters.map((f) => (f.id === id ? { ...f, checked: !f.checked } : f))
    );
  };

  const activeFilterIds = filters.filter((f) => f.checked).map((f) => f.id);
  const filteredEvents = timelineEvents.filter((event) =>
    activeFilterIds.includes(event.category)
  );

  return (
    <div className="p-4">
      <div className="flex gap-4">
        {/* Left Column - Filters */}
        <div className="w-64 flex-shrink-0 space-y-4">
          {/* Scheduled AI Reminders Card */}
          <div className="rounded border border-border bg-card p-4">
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Scheduled AI Reminders
            </h3>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="text-sm">No scheduled reminders</span>
            </div>
          </div>

          {/* Filters Card */}
          <div className="rounded border border-border bg-card p-4">
            <h3 className="text-sm font-semibold text-foreground mb-3">
              Filters
            </h3>
            <div className="space-y-2">
              {filters.map((filter) => (
                <label
                  key={filter.id}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={filter.checked}
                    onChange={() => toggleFilter(filter.id)}
                    className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
                  />
                  <span className="text-sm text-foreground">{filter.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Timeline */}
        <div className="flex-1">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">Timeline</h2>
            <button className="flex items-center gap-1.5 rounded border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted">
              <Plus className="h-3.5 w-3.5" />
              Add Note
            </button>
          </div>

          {/* Timeline Events */}
          <div className="space-y-3">
            {filteredEvents.map((event) => (
              <div
                key={event.id}
                className="rounded border border-border bg-card p-4"
              >
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                    <event.icon className="h-4 w-4 text-muted-foreground" />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {event.applicant && (
                        <span className="text-sm font-medium text-foreground">
                          {event.applicant}:
                        </span>
                      )}
                      <span className="text-sm font-medium text-foreground">
                        {event.title}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${getCategoryColor(
                          event.category
                        )}`}
                      >
                        {getCategoryLabel(event.category)}
                      </span>
                    </div>
                    {event.description && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {event.description}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-muted-foreground">
                      {event.timestamp}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {filteredEvents.length === 0 && (
              <div className="rounded border border-border bg-card p-8 text-center">
                <Clock className="mx-auto h-8 w-8 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">
                  No timeline events match the selected filters.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimelineTab;
