import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  hint?: string;
  className?: string;
}

export function StatCard({ label, value, icon: Icon, hint, className }: StatCardProps) {
  return (
    <Card className={cn("p-5", className)}>
      <CardContent className="p-0">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--color-muted-foreground)]">{label}</span>
          {Icon && <Icon className="h-4 w-4 text-[var(--color-muted-foreground)]" strokeWidth={1.5} />}
        </div>
        <div className="mt-2 text-2xl font-semibold tabular-nums tracking-tight">{value}</div>
        {hint && <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">{hint}</p>}
      </CardContent>
    </Card>
  );
}