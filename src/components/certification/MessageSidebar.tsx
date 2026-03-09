import { useState } from "react";
import {
  X,
  Phone,
  Settings,
  ArrowUp,
  ChevronDown,
  Mail,
  MessageSquare,
  Plus,
  Clock,
  Upload,
  Send,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HouseholdMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
}

interface Message {
  id: string;
  content: string;
  sender: string;
  channel: "email" | "sms";
  timestamp: string;
  expandable?: boolean;
}

interface MessageSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedMember: HouseholdMember | null;
  buildingName: string;
}

// Mock messages for recertification context
const mockMessages: Message[] = [
  {
    id: "1",
    content:
      "Hi Riccardo,\n\nYour annual recertification for Riverside Commons is due on Mar 1, 2025. Please complete your certification by logging in to your resident portal and uploading the required income documentation.\n\nRequired documents:\n• Recent pay stubs (last 3 months)\n• Current bank statements\n• Any additional income verification\n\nPlease complete this as soon as possible to avoid any delays in your lease renewal.\n\nThank you,\nRiverside Commons Management",
    sender: "AI Assistant via Email",
    channel: "email",
    timestamp: "Jan 15, 2025",
    expandable: true,
  },
  {
    id: "2",
    content:
      "This is your 90-day reminder. Your recertification is due in 90 days. Please start gathering your income documents.",
    sender: "AI Assistant via SMS",
    channel: "sms",
    timestamp: "Dec 1, 2024",
  },
  {
    id: "3",
    content:
      "Reminder: 60 days remaining to complete your recertification. Please upload any outstanding income documentation to your resident portal.",
    sender: "AI Assistant via Email",
    channel: "email",
    timestamp: "Jan 1, 2025",
  },
  {
    id: "4",
    content:
      "Great news! Riccardo Garcia has submitted their portion of the recertification. We're now waiting on Maria Garcia to complete her submission.",
    sender: "AI Assistant via SMS",
    channel: "sms",
    timestamp: "Jan 29, 2025",
  },
];

const MessageSidebar = ({
  open,
  onOpenChange,
  selectedMember,
  buildingName,
}: MessageSidebarProps) => {
  const [messageFilter, setMessageFilter] = useState("all");
  const [replyText, setReplyText] = useState("");
  const [expandedMessages, setExpandedMessages] = useState<Set<string>>(new Set());

  const toggleMessageExpansion = (messageId: string) => {
    const newExpanded = new Set(expandedMessages);
    if (newExpanded.has(messageId)) {
      newExpanded.delete(messageId);
    } else {
      newExpanded.add(messageId);
    }
    setExpandedMessages(newExpanded);
  };

  if (!selectedMember) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[480px] sm:max-w-[480px] p-0 flex flex-col">
        {/* Header */}
        <SheetHeader className="px-4 py-3 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <SheetTitle className="text-base font-semibold text-foreground">
                {selectedMember.name}
              </SheetTitle>
              <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                Prospect
              </span>
              <span className="rounded-full bg-link/10 px-2 py-0.5 text-xs font-medium text-link">
                Started
              </span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-1">{buildingName}</p>
        </SheetHeader>

        {/* Action Bar */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
          <div className="flex items-center gap-2">
            <button className="flex h-7 w-7 items-center justify-center rounded hover:bg-muted">
              <ArrowUp className="h-4 w-4 text-muted-foreground" />
            </button>
            <button className="flex h-7 w-7 items-center justify-center rounded hover:bg-muted">
              <Settings className="h-4 w-4 text-muted-foreground" />
            </button>
            <button className="flex items-center gap-1 rounded border border-border px-2 py-1 text-xs font-medium text-foreground hover:bg-muted">
              <Phone className="h-3 w-3" />
              Call
            </button>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-1 rounded border border-border px-2 py-1 text-xs font-medium text-foreground hover:bg-muted">
                All Communication
                <ChevronDown className="h-3 w-3" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setMessageFilter("all")}>
                All Communication
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setMessageFilter("email")}>
                Email Only
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setMessageFilter("sms")}>
                SMS Only
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {mockMessages
            .filter((msg) => messageFilter === "all" || msg.channel === messageFilter)
            .map((message) => {
              const isExpanded = expandedMessages.has(message.id);
              const shouldTruncate = message.expandable && message.content.length > 200;
              const displayContent = shouldTruncate && !isExpanded
                ? message.content.substring(0, 200) + "..."
                : message.content;

              return (
                <div key={message.id} className="flex flex-col items-end">
                  <div className="max-w-[85%] rounded-lg border border-border bg-muted/50 p-3">
                    <p className="text-sm text-foreground whitespace-pre-wrap">
                      {displayContent}
                    </p>
                    {shouldTruncate && (
                      <button
                        onClick={() => toggleMessageExpansion(message.id)}
                        className="mt-2 text-xs font-medium text-link hover:underline"
                      >
                        {isExpanded ? "Show Less ▲" : "View More ▼"}
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground">
                    {message.channel === "email" ? (
                      <Mail className="h-3 w-3" />
                    ) : (
                      <MessageSquare className="h-3 w-3" />
                    )}
                    <span>{message.sender}</span>
                    <span>•</span>
                    <span>{message.timestamp}</span>
                  </div>
                </div>
              );
            })}
        </div>

        {/* Reply Section */}
        <div className="border-t border-border p-4 space-y-3">
          {/* Message Type Selector */}
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted">
                  Text message
                  <ChevronDown className="h-3 w-3" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem>Text message</DropdownMenuItem>
                <DropdownMenuItem>Email</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <button className="flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted">
              <Plus className="h-3 w-3" />
              Add Note
            </button>
            <button className="flex items-center gap-1 rounded border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted">
              <Clock className="h-3 w-3" />
              Reminder
            </button>
          </div>

          {/* Reply Input */}
          <div className="flex items-end gap-2">
            <div className="flex-1 rounded border border-border bg-background">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Type a reply..."
                className="w-full resize-none bg-transparent px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                rows={2}
              />
            </div>
            <div className="flex flex-col gap-1">
              <button className="flex h-8 w-8 items-center justify-center rounded border border-border hover:bg-muted">
                <Upload className="h-4 w-4 text-muted-foreground" />
              </button>
              <button className="flex h-8 w-8 items-center justify-center rounded bg-primary text-primary-foreground hover:bg-primary/90">
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MessageSidebar;
