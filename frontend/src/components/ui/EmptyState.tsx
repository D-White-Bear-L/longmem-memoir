import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  /** 与主按钮搭配的次级提示 */
  hint?: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  hint,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 px-6 py-14 text-center",
        className,
      )}
    >
      {Icon && (
        <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--color-brand-border)] bg-[var(--color-brand-soft)] text-[var(--color-brand)] shadow-xs">
          <Icon className="h-6 w-6" strokeWidth={1.6} />
        </div>
      )}
      <p className="text-body font-medium">{title}</p>
      {description && (
        <p className="max-w-sm text-caption leading-6 text-[var(--color-muted-foreground)]">
          {description}
        </p>
      )}
      {hint && <p className="text-label text-[var(--color-muted-foreground)]">{hint}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
