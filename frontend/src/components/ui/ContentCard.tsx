import type { HTMLAttributes, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const contentCardVariants = cva(
  "rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-card-foreground)] shadow-sm",
  {
    variants: {
      tone: {
        default: "",
        accent:
          "border-[var(--color-brand-border)] bg-[linear-gradient(180deg,var(--color-brand-soft),var(--color-card))]",
        muted: "bg-[var(--color-muted)] shadow-none",
      },
    },
    defaultVariants: { tone: "default" },
  },
);

export interface ContentCardProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof contentCardVariants> {
  title?: string;
  description?: string;
  icon?: LucideIcon;
  /** 头部右侧操作区（按钮、Badge 等） */
  actions?: ReactNode;
  /** 内容区是否使用默认内边距 */
  padded?: boolean;
}

export function ContentCard({
  title,
  description,
  icon: Icon,
  actions,
  padded = true,
  tone,
  className,
  children,
  ...props
}: ContentCardProps) {
  return (
    <div className={cn(contentCardVariants({ tone }), className)} {...props}>
      {(title || actions) && (
        <div className="flex items-start justify-between gap-3 px-5 pt-5">
          <div className="flex min-w-0 items-start gap-2.5">
            {Icon && (
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
                <Icon className="h-4 w-4" strokeWidth={1.7} />
              </span>
            )}
            <div className="min-w-0">
              <h3 className="text-body font-semibold leading-tight tracking-[var(--tracking-tight)]">
                {title}
              </h3>
              {description && (
                <p className="mt-1 text-caption text-[var(--color-muted-foreground)]">
                  {description}
                </p>
              )}
            </div>
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={cn(padded && "p-5", title && "pt-4")}>{children}</div>
    </div>
  );
}
