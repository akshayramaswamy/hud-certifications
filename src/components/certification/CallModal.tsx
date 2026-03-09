import { useState } from "react";
import { X, Phone, ChevronDown } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HouseholdMember {
  id: string;
  name: string;
  phone: string;
}

interface CallModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedMember: HouseholdMember | null;
  householdMembers: HouseholdMember[];
  buildingName: string;
}

const CallModal = ({
  open,
  onOpenChange,
  selectedMember,
  householdMembers,
  buildingName,
}: CallModalProps) => {
  const [selectedRecipient, setSelectedRecipient] = useState<HouseholdMember | null>(
    selectedMember
  );
  const [callFromMobile, setCallFromMobile] = useState(false);

  // Update selected recipient when modal opens with a new member
  useState(() => {
    if (selectedMember) {
      setSelectedRecipient(selectedMember);
    }
  });

  const callerIdNumber = "+1 (888) 819-1304";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] p-0 gap-0 overflow-hidden">
        {/* Dark Header */}
        <DialogHeader className="bg-foreground px-4 py-3">
          <DialogTitle className="text-sm font-medium text-background flex items-center justify-between">
            Call Outbound
          </DialogTitle>
        </DialogHeader>

        <div className="p-4 space-y-4">
          {/* Caller ID Section */}
          <div>
            <p className="text-xs text-muted-foreground mb-1">
              Your Caller ID Display Number
            </p>
            <p className="text-sm font-semibold text-foreground">
              {callerIdNumber}
            </p>
            <p className="text-xs text-muted-foreground">{buildingName}</p>
          </div>

          {/* Call from mobile toggle */}
          <div className="flex items-center justify-between py-2 border-b border-border">
            <div className="flex items-center gap-1">
              <span className="text-sm text-foreground">
                Call from your office or mobile phone
              </span>
              <span className="text-muted-foreground cursor-help">(?)</span>
            </div>
            <button
              onClick={() => setCallFromMobile(!callFromMobile)}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                callFromMobile ? "bg-primary" : "bg-muted"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-background transition-transform ${
                  callFromMobile ? "translate-x-4" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          {/* Recipient Selection */}
          <div>
            <p className="text-xs text-muted-foreground mb-2">To</p>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex w-full items-center justify-between rounded border border-border bg-background px-3 py-2 text-sm font-medium text-foreground hover:bg-muted">
                  <span>
                    {selectedRecipient?.phone || "Select recipient"}
                  </span>
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-[352px]">
                {householdMembers.map((member) => (
                  <DropdownMenuItem
                    key={member.id}
                    onClick={() => setSelectedRecipient(member)}
                    className="flex flex-col items-start"
                  >
                    <span className="font-medium">{member.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {member.phone}
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Call Button */}
          <div className="flex justify-center pt-4">
            <button
              onClick={() => {
                // Simulate call action
                console.log("Calling:", selectedRecipient);
                onOpenChange(false);
              }}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-status-new text-white hover:bg-status-new/90 transition-colors"
            >
              <Phone className="h-6 w-6" />
            </button>
          </div>

          {/* Footer text */}
          <p className="text-center text-xs text-muted-foreground">
            Call will be connected from browser
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CallModal;
