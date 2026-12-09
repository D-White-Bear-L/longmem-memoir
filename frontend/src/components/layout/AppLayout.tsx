import { useState } from "react";
import { Brain, Camera, Video, Sun, Moon } from "lucide-react";
import { NavLink, Outlet } from "react-router";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

const nav = [
  { to: "/analyze", label: "视频分析", icon: Video },
  { to: "/memory", label: "记忆检索", icon: Brain },
  { to: "/live", label: "实时", icon: Camera },
];

export function AppLayout() {
  const [theme, setTheme] = useState<"light" | "dark">(
    typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light",
  );

  return (
    <div className="flex h-screen bg-[var(--color-background)] text-[var(--color-foreground)]">
      <aside className="flex w-60 shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-card)]">
        <div className="flex h-14 items-center gap-2 border-b border-[var(--color-border)] px-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-primary)] text-[var(--color-primary-foreground)]">
            <Brain size={16} />
          </div>
          <span className="text-sm font-semibold tracking-tight">Memoir</span>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-[var(--color-secondary)] font-medium text-[var(--color-foreground)]"
                    : "text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)]",
                )
              }
            >
              <Icon size={16} strokeWidth={1.75} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[var(--color-border)] p-3">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-3 text-[var(--color-muted-foreground)]"
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            {theme === "dark" ? "浅色模式" : "深色模式"}
          </Button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-5xl p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}