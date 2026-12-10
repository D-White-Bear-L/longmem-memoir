import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  /** 显示在数值下方的小字（如「较上周 +12%」） */
  hint?: string;
  /** 变化趋势：正/负/中性 */
  trend?: "up" | "down" | "neutral";
  className?: string;
}

export function StatCard({ label, value, icon: Icon, hint, trend, className }: StatCardProps) {
  return (
    <Card className={cn("p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-caption text-[var(--color-muted-foreground)]">{label}</p>
          <div className="mt-2.5 text-num font-semibold leading-none tracking-[var(--tracking-tight)] tabular-nums">
            {value}
          </div>
        </div>
        {Icon && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-muted-foreground)]">
            <Icon className="h-4 w-4" strokeWidth={1.6} />
          </span>
        )}
      </div>
      {hint && (
        <p
          className={cn(
            "mt-3 border-t border-[var(--color-border)] pt-2.5 text-label",
            trend === "up" && "text-[var(--color-success)]",
            trend === "down" && "text-[var(--color-destructive)]",
            (!trend || trend === "neutral") && "text-[var(--color-muted-foreground)]",
          )}
        >
          {hint}
        </p>
      )}
    </Card>
  );
}
