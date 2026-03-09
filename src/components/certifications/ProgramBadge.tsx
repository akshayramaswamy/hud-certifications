import { cn } from "@/lib/utils";

interface ProgramBadgeProps {
  program: string;
}

function getProgramStyles(program: string): string {
  if (program === "Section 8 PBRA") {
    // Blue/navy color scheme to distinguish from LIHTC green
    return "border-[#1E3A5F] bg-[#1E3A5F] text-white";
  }
  if (program.startsWith("LIHTC")) {
    // Keep LIHTC in a muted green tone for layered properties
    return "border-[#166534] bg-[#DCFCE7] text-[#166534]";
  }
  if (program.startsWith("HOME")) {
    return "border-[#0369A1] bg-[#E0F2FE] text-[#0369A1]";
  }
  if (program.startsWith("Section 236") || program.startsWith("Section 515")) {
    return "border-[#6D28D9] bg-[#EDE9FE] text-[#5627ba]";
  }
  // Default neutral
  return "border-[#eaeaed] bg-[#f5f5f7] text-[#3a3a3b]";
}

export const ProgramBadge = ({ program }: ProgramBadgeProps) => {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap",
        getProgramStyles(program)
      )}
    >
      {program}
    </span>
  );
};

interface ProgramsListProps {
  programs: string[];
}

export const ProgramsList = ({ programs }: ProgramsListProps) => {
  return (
    <div className="flex flex-wrap gap-1">
      {programs.map((program, idx) => (
        <ProgramBadge key={idx} program={program} />
      ))}
    </div>
  );
};
