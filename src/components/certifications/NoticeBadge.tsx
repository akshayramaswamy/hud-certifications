import { CertificationNotice, NoticeType } from "@/types/certification";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface NoticeBadgeProps {
  notice: CertificationNotice;
}

const noticeStyles: Record<NoticeType, string> = {
  "120d": "bg-notice-120d/10 text-notice-120d border-notice-120d/30",
  "90d": "bg-notice-90d/10 text-notice-90d border-notice-90d/30",
  "60d": "bg-notice-60d/10 text-notice-60d border-notice-60d/30",
};

const noticeLabels: Record<NoticeType, string> = {
  "120d": "120-Day Notice",
  "90d": "90-Day Notice",
  "60d": "60-Day Notice",
};

export const NoticeBadge = ({ notice }: NoticeBadgeProps) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className={cn(
              "inline-flex items-center rounded border px-1.5 py-0.5 text-2xs font-medium cursor-default",
              noticeStyles[notice.type]
            )}
          >
            {notice.type}
          </span>
        </TooltipTrigger>
        <TooltipContent>
          <p className="font-medium">{noticeLabels[notice.type]}</p>
          <p className="text-xs text-muted-foreground">Sent: {notice.sentDate}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

interface NoticesListProps {
  notices: CertificationNotice[];
}

export const NoticesList = ({ notices }: NoticesListProps) => {
  if (notices.length === 0) {
    return <span className="text-muted-foreground">–</span>;
  }

  // Show only the most recent notice (last in array = most recent)
  const mostRecentNotice = notices[notices.length - 1];

  return <NoticeBadge notice={mostRecentNotice} />;
};
