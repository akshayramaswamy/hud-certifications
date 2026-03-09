import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Upload } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import UploadPaperCertModal from "@/components/certification/UploadPaperCertModal";

const Header = () => {
  const navigate = useNavigate();
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  return (
    <header className="flex h-[68px] items-center justify-between border-b border-[#f5f5f7] bg-white px-5">
      <div className="flex flex-col">
        <h1 className="text-xl font-medium text-black">Certifications</h1>
        <span className="text-xs text-[#838385]">Section 8 PBRA — HUD Handbook 4350.3</span>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="flex items-center gap-2 rounded bg-[#7638fa] px-3.5 py-[7px] text-xs font-normal text-white hover:bg-[#6a2ef0]">
            <Plus className="h-4 w-4" strokeWidth={2} />
            New Certification
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuItem className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-muted-foreground" />
            Move-In Certification
          </DropdownMenuItem>
          <DropdownMenuItem className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-muted-foreground" />
            Annual Recertification
          </DropdownMenuItem>
          <DropdownMenuItem className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-muted-foreground" />
            Interim Recertification
          </DropdownMenuItem>
          <DropdownMenuItem className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-muted-foreground" />
            Move-Out / Termination
          </DropdownMenuItem>
          <DropdownMenuItem className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-muted-foreground" />
            Gross Rent Change
          </DropdownMenuItem>
          <DropdownMenuItem
            className="flex items-center gap-2"
            onClick={() => setUploadModalOpen(true)}
          >
            <Upload className="h-4 w-4 text-muted-foreground" />
            Upload Paper Certification (HUD-50059)
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <UploadPaperCertModal
        open={uploadModalOpen}
        onOpenChange={setUploadModalOpen}
        mode="new"
        onComplete={(certId) => navigate(`/application/${certId}`)}
      />
    </header>
  );
};

export default Header;
