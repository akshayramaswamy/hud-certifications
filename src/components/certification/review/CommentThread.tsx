// CommentThread Component
// Displays a list of comments for an issue

import { Trash2 } from "lucide-react";
import { Comment } from "@/types/review";

interface CommentThreadProps {
  comments: Comment[];
  onDeleteComment?: (commentId: string) => void;
  isReadOnly?: boolean;
}

const CommentThread = ({ comments, onDeleteComment, isReadOnly }: CommentThreadProps) => {
  if (comments.length === 0) {
    return (
      <div className="text-xs text-muted-foreground py-2 text-center">
        No comments yet
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-3 max-h-48 overflow-y-auto">
      {comments.map((comment) => (
        <div
          key={comment.id}
          className="group rounded-md bg-muted/50 p-2.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium text-foreground truncate">
                  {comment.author}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {formatDate(comment.createdAt)}
                </span>
              </div>
              <p className="text-xs text-foreground/90 whitespace-pre-wrap break-words">
                {comment.text}
              </p>
            </div>
            {!isReadOnly && onDeleteComment && (
              <button
                onClick={() => onDeleteComment(comment.id)}
                className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/10 transition-opacity"
                title="Delete comment"
              >
                <Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default CommentThread;
