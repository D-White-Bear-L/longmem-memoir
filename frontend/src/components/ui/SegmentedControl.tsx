import { cn } from "@/lib/utils";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}

/** 分段选择器：DesignLab 的参数与状态切换共用。 */
export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <p className="text-caption text-[var(--color-muted-foreground)]">{label}</p>
      <div
        role="group"
        aria-label={label}
        className="grid gap-0.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] p-0.5"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={cn(
                "h-7 rounded-[6px] text-label font-medium transition-colors duration-[var(--transition-fast)]",
                active
                  ? "bg-[var(--color-raised)] text-[var(--color-foreground)] shadow-xs"
                  : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
