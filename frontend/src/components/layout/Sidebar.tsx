import {
  Brain,
  Camera,
  FlaskConical,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  ScanEye,
  Sparkles,
  X,
} from "lucide-react";
import { Link, NavLink } from "react-router";
import { Button } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { APP_NAME } from "@/config";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/analyze", label: "视频分析", hint: "提取事件与记忆", icon: ScanEye },
  { to: "/memory", label: "记忆检索", hint: "对话找回过去", icon: Brain },
  { to: "/live", label: "实时感知", hint: "边看边记", icon: Camera },
  { to: "/design-lab", label: "视觉实验室", hint: "DesignLab", icon: FlaskConical },
];

export interface SidebarProps {
  /** 移动端抽屉是否打开 */
  mobileOpen: boolean;
  /** 桌面端是否折叠为图标栏 */
  collapsed: boolean;
  onCloseMobile: () => void;
  onToggleCollapsed: () => void;
}

export function Sidebar({
  mobileOpen,
  collapsed,
  onCloseMobile,
  onToggleCollapsed,
}: SidebarProps) {
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-[var(--z-fixed)] flex w-[264px] shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-card)] transition-[translate,width] duration-[var(--transition-slow)] ease-[var(--ease-emphasized)] lg:static lg:translate-x-0",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
        collapsed ? "lg:w-[88px]" : "lg:w-[264px]",
      )}
      aria-label="侧边栏"
    >
      {/* 品牌 + 折叠按钮（右上角） */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center gap-1 border-b border-[var(--color-border)] px-4",
          collapsed && "lg:px-2",
        )}
      >
        <Link
          to="/analyze"
          className="flex min-w-0 items-center gap-3 rounded-lg outline-offset-4"
          aria-label={`${APP_NAME} 首页`}
        >
          <span className="brand-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--color-brand-foreground)] shadow-[0_8px_24px_-8px_color-mix(in_srgb,var(--color-brand)_65%,transparent)]">
            <Brain size={18} strokeWidth={1.9} />
          </span>
          <span className={cn("min-w-0", collapsed && "lg:hidden")}>
            <span className="block text-[15px] font-semibold leading-tight tracking-[var(--tracking-tight)]">
              {APP_NAME}
            </span>
            <span className="mt-0.5 block text-label text-[var(--color-muted-foreground)]">
              个人长期记忆
            </span>
          </span>
        </Link>
        <div className="ml-auto flex shrink-0 items-center">
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-[var(--color-muted-foreground)] lg:hidden"
            onClick={onCloseMobile}
            aria-label="关闭菜单"
          >
            <X size={16} />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? "展开侧边栏" : "折叠侧边栏"}
            title={collapsed ? "展开侧边栏" : "折叠侧边栏"}
            aria-expanded={!collapsed}
            className="hidden text-[var(--color-muted-foreground)] lg:inline-flex"
          >
            {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </Button>
        </div>
      </div>

      {/* 主操作 */}
      <div className={cn("px-3 pt-4", collapsed && "lg:px-2")}>
        <Button
          asChild
          className={cn("w-full", collapsed ? "lg:justify-center lg:px-0" : "justify-start gap-2")}
        >
          <Link to="/analyze" title="记录新回忆" aria-label="记录新回忆">
            <Plus size={16} strokeWidth={2} />
            <span className={cn(collapsed && "lg:hidden")}>记录新回忆</span>
          </Link>
        </Button>
      </div>

      {/* 导航 */}
      <nav
        className={cn("flex-1 overflow-y-auto px-3 pt-6", collapsed && "lg:px-2")}
        aria-label="主导航"
      >
        <p
          className={cn(
            "px-2 pb-2 text-label font-medium uppercase tracking-[0.14em] text-[var(--color-muted-foreground)]",
            collapsed && "lg:hidden",
          )}
        >
          工作区
        </p>
        <div className="space-y-1">
          {nav.map(({ to, label, hint, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={collapsed ? `${label} · ${hint}` : undefined}
              className={({ isActive }) =>
                cn(
                  "group relative flex items-center gap-3 rounded-lg py-2 transition-colors duration-[var(--transition-fast)]",
                  collapsed ? "lg:justify-center lg:px-0" : "px-2.5",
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
                  <span className={cn("min-w-0", collapsed && "lg:hidden")}>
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
      <div
        className={cn(
          "shrink-0 space-y-3 border-t border-[var(--color-border)] px-3 py-3",
          collapsed && "lg:space-y-2 lg:px-2 lg:py-2",
        )}
      >
        <div
          className={cn(
            "rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-2.5",
            collapsed && "lg:border-transparent lg:bg-transparent lg:p-0",
          )}
        >
          <div
            className={cn(
              "flex items-center justify-between px-1 pb-2",
              collapsed && "lg:hidden",
            )}
          >
            <span className="text-label font-medium text-[var(--color-muted-foreground)]">
              外观
            </span>
            <Sparkles size={12} className="text-[var(--color-brand)]" aria-hidden />
          </div>
          <div className={cn(collapsed && "lg:hidden")}>
            <ThemeToggle />
          </div>
          <div className={cn("hidden", collapsed && "lg:block")}>
            <ThemeToggle compact />
          </div>
        </div>

        <div
          className={cn(
            "flex items-center justify-between px-1",
            collapsed && "lg:hidden",
          )}
        >
          <span className="text-label text-[var(--color-muted-foreground)]">
            v0.1 · 预览版
          </span>
          <span className="inline-flex items-center gap-1.5 text-label text-[var(--color-muted-foreground)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-success)]" aria-hidden />
            本地
          </span>
        </div>
      </div>
    </aside>
  );
}
