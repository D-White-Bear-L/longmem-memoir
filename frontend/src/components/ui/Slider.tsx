import { cn } from "@/lib/utils";

export interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  /** 展示值格式化；优先级高于 unit */
  formatValue?: (value: number) => string;
  disabled?: boolean;
  className?: string;
}

/** 带标签与当前值的原生 range。 */
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
  formatValue,
  disabled = false,
  className,
}: SliderProps) {
  const display = formatValue ? formatValue(value) : `${value}${unit}`;

  return (
    <label className={cn("block space-y-1.5", disabled && "opacity-50", className)}>
      <span className="flex items-center justify-between gap-2 text-caption">
        <span className="text-[var(--color-muted-foreground)]">{label}</span>
        <span className="font-medium tabular-nums text-[var(--color-foreground)]">{display}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        className="lab-range"
        aria-label={label}
      />
    </label>
  );
}
