import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import {
  type ThemeMode,
  applyTheme,
  getStoredTheme,
  setTheme,
} from "@/lib/theme";
import { cn } from "@/lib/utils";

const MODES: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "浅色", icon: Sun },
  { value: "dark", label: "深色", icon: Moon },
  { value: "system", label: "系统", icon: Monitor },
];

/** 可见的三段式主题切换：浅色 / 深色 / 跟随系统。 */
export function ThemeToggle({ className }: { className?: string }) {
  const [mode, setMode] = useState<ThemeMode>(() =>
    typeof window === "undefined" ? "system" : getStoredTheme(),
  );

  // 应用主题并持久化；system 模式下继续跟随系统变化
  useEffect(() => {
    setTheme(mode);
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      if (getStoredTheme() === "system") applyTheme("system");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [mode]);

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
            onClick={() => setMode(value)}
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
