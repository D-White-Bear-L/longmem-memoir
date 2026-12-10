import { Monitor, Moon, Sun } from "lucide-react";
import {
  type ThemeMode,
  setTheme,
  useThemeMode,
} from "@/lib/theme";
import { cn } from "@/lib/utils";

const MODES: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "浅色", icon: Sun },
  { value: "dark", label: "深色", icon: Moon },
  { value: "system", label: "系统", icon: Monitor },
];

interface ThemeToggleProps {
  className?: string;
  /** 折叠侧边栏中使用：单图标按钮，点击循环切换三种模式 */
  compact?: boolean;
}

/** 主题切换：展开态为三段式，折叠态为单图标循环切换。 */
export function ThemeToggle({ className, compact = false }: ThemeToggleProps) {
  const mode = useThemeMode();
  const current = MODES.find((m) => m.value === mode) ?? MODES[2];

  if (compact) {
    const next = MODES[(MODES.indexOf(current) + 1) % MODES.length];
    return (
      <button
        type="button"
        aria-label={`切换主题（当前：${current.label}）`}
        title={`当前：${current.label}主题，点击切换为${next.label}`}
        onClick={() => setTheme(next.value)}
        className={cn(
          "flex h-8 w-full items-center justify-center rounded-md text-[var(--color-muted-foreground)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)]",
          className,
        )}
      >
        <current.icon size={16} strokeWidth={1.9} />
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="主题外观"
      className={cn(
        "grid grid-cols-3 gap-0.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] p-0.5",
        className,
      )}
    >
      {MODES.map(({ value, label, icon: Icon }) => {
        const active = mode === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            aria-label={`${label}主题`}
            title={`${label}主题`}
            onClick={() => setTheme(value)}
            className={cn(
              "flex h-7 items-center justify-center gap-1 rounded-[6px] text-label font-medium transition-all duration-[var(--transition-fast)]",
              active
                ? "bg-[var(--color-raised)] text-[var(--color-foreground)] shadow-xs"
                : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]",
            )}
          >
            <Icon size={13} strokeWidth={1.9} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
