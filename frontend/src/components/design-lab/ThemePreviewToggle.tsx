import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export type PreviewTheme = "light" | "dark";

export interface ThemePreviewToggleProps {
  value: PreviewTheme;
  onChange: (value: PreviewTheme) => void;
  className?: string;
}

/** DesignLab 内部的局部主题预览开关（只作用于包裹的 data-theme 容器）。 */
export function ThemePreviewToggle({ value, onChange, className }: ThemePreviewToggleProps) {
  return (
    <div
      role="group"
      aria-label="预览主题"
      className={cn(
        "flex items-center gap-0.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] p-0.5",
        className,
      )}
    >
      {(
        [
          { value: "light", label: "Light", icon: Sun },
          { value: "dark", label: "Dark", icon: Moon },
        ] as const
      ).map(({ value: option, label, icon: Icon }) => {
        const active = value === option;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            aria-label={`${label} 预览`}
            onClick={() => onChange(option)}
            className={cn(
              "inline-flex h-7 items-center gap-1 rounded-[6px] px-2.5 text-label font-medium transition-colors duration-[var(--transition-fast)]",
              active
                ? "bg-[var(--color-raised)] text-[var(--color-foreground)] shadow-xs"
                : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]",
            )}
          >
            <Icon size={12} strokeWidth={1.9} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
