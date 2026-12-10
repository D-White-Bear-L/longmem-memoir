import { useEffect, useState } from "react";
import { Brain, Camera, Menu, Plus, ScanEye, Sparkles, X } from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Toaster } from "@/components/ui/Toast";
import { APP_NAME } from "@/config";

const nav = [
  { to: "/analyze", label: "视频分析", hint: "提取事件与记忆", icon: ScanEye },
  { to: "/memory", label: "记忆检索", hint: "对话找回过去", icon: Brain },
  { to: "/live", label: "实时感知", hint: "边看边记", icon: Camera },
];

export function AppLayout() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  // 路由变化时自动收起移动端抽屉
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // 切回桌面宽度时收起抽屉
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => setMobileOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <div className="flex h-dvh bg-[var(--color-background)] text-[var(--color-foreground)]">
      {/* 移动端遮罩 */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[var(--z-backdrop)] bg-[var(--color-overlay)] backdrop-blur-[2px] animate-fade-in lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden
        />
      )}

      {/* Sidebar：桌面固定，移动端抽屉 */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-[var(--z-fixed)] flex w-[264px] shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-card)] transition-transform duration-[var(--transition-slow)] ease-[var(--ease-emphasized)] lg:static lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
        aria-label="侧边栏"
      >
        {/* 品牌 */}
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-[var(--color-border)] px-4">
          <Link
            to="/analyze"
            className="flex min-w-0 items-center gap-3 rounded-lg outline-offset-4"
            aria-label={`${APP_NAME} 首页`}
          >
            <span className="brand-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--color-brand-foreground)] shadow-[0_8px_24px_-8px_color-mix(in_srgb,var(--color-brand)_65%,transparent)]">
              <Brain size={18} strokeWidth={1.9} />
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] font-semibold leading-tight tracking-[var(--tracking-tight)]">
                {APP_NAME}
              </span>
              <span className="mt-0.5 block text-label text-[var(--color-muted-foreground)]">
                个人长期记忆
              </span>
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon-sm"
            className="ml-auto text-[var(--color-muted-foreground)] lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-label="关闭菜单"
          >
            <X size={16} />
          </Button>
        </div>

        {/* 主操作 */}
        <div className="px-3 pt-4">
          <Button asChild className="w-full justify-start gap-2 shadow-sm">
            <Link to="/analyze">
              <Plus size={16} strokeWidth={2} />
              记录新回忆
            </Link>
          </Button>
        </div>

        {/* 导航 */}
        <nav className="flex-1 overflow-y-auto px-3 pt-6" aria-label="主导航">
          <p className="px-2 pb-2 text-label font-medium uppercase tracking-[0.14em] text-[var(--color-muted-foreground)]">
            工作区
          </p>
          <div className="space-y-1">
            {nav.map(({ to, label, hint, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    "group relative flex items-center gap-3 rounded-lg px-2.5 py-2 transition-colors duration-[var(--transition-fast)]",
                    isActive
                      ? "bg-[var(--color-brand-soft)] text-[var(--color-foreground)]"
                      : "text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)]",
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        "absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-[var(--color-brand)] transition-opacity",
                        isActive ? "opacity-100" : "opacity-0",
                      )}
                      aria-hidden
                    />
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors",
                        isActive
                          ? "bg-[var(--color-card)] text-[var(--color-brand)] shadow-xs"
                          : "text-[var(--color-muted-foreground)] group-hover:text-[var(--color-foreground)]",
                      )}
                    >
                      <Icon size={16} strokeWidth={1.8} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium leading-tight">{label}</span>
                      <span className="mt-0.5 block truncate text-label text-[var(--color-muted-foreground)]">
                        {hint}
                      </span>
                    </span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* 底部：外观切换 + 版本 */}
        <div className="shrink-0 space-y-3 border-t border-[var(--color-border)] px-3 py-3">
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-2.5">
            <div className="flex items-center justify-between px-1 pb-2">
              <span className="text-label font-medium text-[var(--color-muted-foreground)]">
                外观
              </span>
              <Sparkles size={12} className="text-[var(--color-brand)]" aria-hidden />
            </div>
            <ThemeToggle />
          </div>
          <div className="flex items-center justify-between px-1 text-label text-[var(--color-muted-foreground)]">
            <span>v0.1 · 预览版</span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-success)]" aria-hidden />
              本地
            </span>
          </div>
        </div>
      </aside>

      {/* 主内容 */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* 移动端顶栏 */}
        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-[var(--color-border)] bg-[var(--color-card)] px-4 lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(true)}
            aria-label="打开菜单"
          >
            <Menu size={18} />
          </Button>
          <span className="text-sm font-semibold">{APP_NAME}</span>
        </div>

        <div className="relative flex-1 overflow-y-auto">
          {/* 顶部环境光 */}
          <div
            className="ambient-glow pointer-events-none absolute inset-x-0 top-0 h-72"
            aria-hidden
          />
          <div className="relative mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
            <Outlet />
          </div>
        </div>
      </main>

      <Toaster />
    </div>
  );
}
