import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { Outlet, useLocation } from "react-router";
import { Button } from "@/components/ui/Button";
import { Sidebar } from "@/components/layout/Sidebar";
import { Toaster } from "@/components/ui/Toast";
import { APP_NAME } from "@/config";

const SIDEBAR_KEY = "memoir.sidebar";

export function AppLayout() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem(SIDEBAR_KEY) === "collapsed";
    } catch {
      return false;
    }
  });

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

  // 移动端抽屉打开时支持 Esc 关闭
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  // 记住用户对侧边栏折叠状态的偏好
  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_KEY, collapsed ? "collapsed" : "expanded");
    } catch {
      /* 隐私模式下忽略 */
    }
  }, [collapsed]);

  return (
    <div className="flex h-dvh bg-[var(--color-background)] text-[var(--color-foreground)]">
      {/* 移动端点击空白处关闭抽屉（不压暗页面；层级低于侧边栏，避免挡住导航） */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[var(--z-sticky)] lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden
        />
      )}

      <Sidebar
        mobileOpen={mobileOpen}
        collapsed={collapsed}
        onCloseMobile={() => setMobileOpen(false)}
        onToggleCollapsed={() => setCollapsed((value) => !value)}
      />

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
