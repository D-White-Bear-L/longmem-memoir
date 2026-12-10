import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** 前置图标 */
  leadingIcon?: React.ReactNode;
  /** 后缀元素（如清除按钮、单位） */
  trailing?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, leadingIcon, trailing, type = "text", ...props }, ref) => (
    <div className="relative w-full">
      {leadingIcon && (
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[var(--color-muted-foreground)]">
          {leadingIcon}
        </span>
      )}
      <input
        ref={ref}
        type={type}
        className={cn(
          "flex h-9 w-full rounded-md border border-[var(--color-input)] bg-[var(--color-card)] px-3 py-1 text-sm shadow-xs transition-all duration-[var(--transition-fast)] ease-[var(--ease-standard)] placeholder:text-[var(--color-muted-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--color-background)] disabled:cursor-not-allowed disabled:opacity-50",
          leadingIcon && "pl-9",
          trailing && "pr-9",
          className,
        )}
        {...props}
      />
      {trailing && (
        <span className="absolute inset-y-0 right-3 flex items-center text-[var(--color-muted-foreground)]">
          {trailing}
        </span>
      )}
    </div>
  ),
);
Input.displayName = "Input";
