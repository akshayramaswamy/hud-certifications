import { cn } from "@/lib/utils";

interface ProgressIndicatorProps {
  progress: number;
}

export const ProgressIndicator = ({ progress }: ProgressIndicatorProps) => {
  const getProgressColor = (value: number) => {
    if (value === 100) return "bg-cert-approved";
    if (value >= 75) return "bg-primary";
    if (value >= 50) return "bg-cert-correction";
    return "bg-muted-foreground";
  };

  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 rounded-full bg-muted overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", getProgressColor(progress))}
          style={{ width: `${progress}%` }}
        />
      </div>
      <span className="text-xs text-foreground tabular-nums">{progress}%</span>
    </div>
  );
};
