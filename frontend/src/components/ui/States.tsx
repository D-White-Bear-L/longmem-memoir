import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface StateProps {
  className?: string;
}

export function LoadingState({ className, label = "加载中…" }: StateProps & { label?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 py-12", className)}>
      <Loader2 className="h-6 w-6 animate-spin text-[var(--color-muted-foreground)]" />
      <p className="text-sm text-[var(--color-muted-foreground)]">{label}</p>
    </div>
  );
}

interface ErrorStateProps extends StateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export function ErrorState({ className, title = "出错了", description, onRetry }: ErrorStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 py-12 text-center", className)}>
      <p className="text-sm font-medium">{title}</p>
      {description && (
        <p className="max-w-sm text-sm text-[var(--color-muted-foreground)]">{description}</p>
      )}
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          重试
        </Button>
      )}
    </div>
  );
}