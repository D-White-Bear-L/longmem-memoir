import { Loader2, CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface StateProps {
  className?: string;
}

export function LoadingState({
  className,
  label = "加载中…",
  compact = false,
}: StateProps & { label?: string; compact?: boolean }) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 text-center",
        compact ? "py-8" : "py-16",
        className,
      )}
    >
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

export function ErrorState({
  className,
  title = "出错了",
  description,
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-1.5 py-14 text-center",
        className,
      )}
    >
      <CircleAlert className="mb-1 h-8 w-8 text-[var(--color-destructive)]" strokeWidth={1.5} />
      <p className="text-sm font-medium">{title}</p>
      {description && (
        <p className="max-w-sm text-sm leading-6 text-[var(--color-muted-foreground)]">
          {description}
        </p>
      )}
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-2" onClick={onRetry}>
          重试
        </Button>
      )}
    </div>
  );
}
