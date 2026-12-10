import { forwardRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface GradientBorderProps extends HTMLAttributes<HTMLDivElement> {
  /** 内层容器样式 */
  innerClassName?: string;
  children?: ReactNode;
}

/** 1px 渐变描边容器；适用于任意表面。 */
export const GradientBorder = forwardRef<HTMLDivElement, GradientBorderProps>(
  ({ className, innerClassName, children, ...props }, ref) => (
    <div ref={ref} className={cn("gradient-border", className)} {...props}>
      <div className={cn("gradient-border-inner", innerClassName)}>{children}</div>
    </div>
  ),
);
GradientBorder.displayName = "GradientBorder";
