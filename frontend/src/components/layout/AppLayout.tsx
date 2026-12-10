import { useEffect, useState } from "react";
import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Outlet, useLocation } from "react-router";
import { Button } from "@/components/ui/Button";
import { Sidebar } from "@/components/layout/Sidebar";
import { Toaster } from "@/components/ui/Toast";
import { APP_NAME } from "@/config";
import { cn } from "@/lib/utils";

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

  // ⌘B / Ctrl+B 折叠展开（输入框内不拦截）
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "b" || !(event.metaKey || event.ctrlKey)) return;
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName.toLowerCase();
      if (tag === "input" || tag === "textarea" || target?.isContentEditable) return;
      event.preventDefault();
      setCollapsed((value) => !value);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="flex h-dvh bg-[var(--color-background)] text-[var(--color-foreground)]">
      {/* 移动端抽屉遮罩：高斯模糊 + 压暗主内容（模糊沿用 Dialog 的 backdrop-blur-[2px]，
          压暗用专门的 --color-scrim：比 Dialog 的 --color-overlay 轻一点，
          深色主题下 0.62 的压暗会把模糊一起埋成纯黑）。
          层级要点：侧边栏是 --z-fixed(1030)，遮罩用 --z-overlay(1025) 夹在中间，
          抽屉才能清晰地浮在遮罩之上；用 --z-backdrop(1040) 会把抽屉一起糊掉。
          常驻渲染 + opacity 过渡（220ms，与抽屉平移同节奏），关闭时 pointer-events 断开，
          这样展开/收起都有渐变，不会「啪」地闪一下。 */}
      <div
        className={cn(
          "fixed inset-0 z-[var(--z-overlay)] bg-[var(--color-scrim)] backdrop-blur-[2px] lg:hidden",
          "transition-opacity duration-[220ms] ease-[var(--ease-standard)]",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setMobileOpen(false)}
        aria-hidden
      />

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

        {/* 抽屉打开时锁住背后滚动：遮罩只挡指针，滚轮仍会传到这个滚动容器 */}
        <div
          className={cn(
            "relative flex-1",
            mobileOpen ? "overflow-y-hidden lg:overflow-y-auto" : "overflow-y-auto",
          )}
        >
          {/* 顶部环境光 */}
          <div
            className="ambient-glow pointer-events-none absolute inset-x-0 top-0 h-72"
            aria-hidden
          />

          {/* 桌面端侧边栏开关：吸顶悬浮在内容区左上角，两种状态都在，不占侧边栏宽度 */}
          <div className="sticky top-0 z-[var(--z-sticky)] hidden h-0 lg:block">
            <div className="absolute left-2 top-3">
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setCollapsed((value) => !value)}
                aria-label={collapsed ? "展开侧边栏" : "折叠侧边栏"}
                aria-expanded={!collapsed}
                title={collapsed ? "展开侧边栏（Ctrl+B）" : "折叠侧边栏（Ctrl+B）"}
                className="text-[var(--color-muted-foreground)] transition-colors duration-200 ease-linear hover:text-[var(--color-foreground)] active:scale-100"
              >
                {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
              </Button>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
            <Outlet />
          </div>
        </div>
      </main>

      <Toaster />
    </div>
  );
}
