import {
  Brain,
  Camera,
  FlaskConical,
  History,
  Plus,
  ScanEye,
  Sparkles,
  X,
} from "lucide-react";
import { Link, useLocation } from "react-router";
import { Button, buttonVariants } from "@/components/ui/Button";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { Tooltip } from "@/components/ui/Tooltip";
import { APP_NAME } from "@/config";
import { cn } from "@/lib/utils";

const nav = [
  // 品牌标记用 Brain；导航里「记忆检索」改用 History，避免图标态栏里出现两个大脑
  { to: "/analyze", label: "视频分析", hint: "提取事件与记忆", icon: ScanEye },
  { to: "/memory", label: "记忆检索", hint: "对话找回过去", icon: History },
  { to: "/live", label: "实时感知", hint: "边看边记", icon: Camera },
  { to: "/design-lab", label: "视觉实验室", hint: "DesignLab", icon: FlaskConical },
];

/** 折叠 / 展开按钮的提示文案（图标态没有可见按钮，靠边缘把手 + 快捷键） */
const RAIL_HINT = "折叠 / 展开（⌘B 或 Ctrl+B）";


export interface SidebarProps {
  /** 移动端抽屉是否打开 */
  mobileOpen: boolean;
  /** 桌面端是否折叠为图标栏 */
  collapsed: boolean;
  onCloseMobile: () => void;
  onToggleCollapsed: () => void;
}

interface NavItemProps {
  to: string;
  label: string;
  hint: string;
  icon: typeof ScanEye;
  active: boolean;
  collapsed: boolean;
}

/**
 * 单个导航项。
 * 图标态下整项就是一个 32px 方块（不再保留内层图标底片），信息由右侧 tooltip 补足。
 */
function NavItem({ to, label, hint, icon: Icon, active, collapsed }: NavItemProps) {
  const link = (
    <Link
      to={to}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? `${label} · ${hint}` : undefined}
      className={cn(
        "group relative flex items-center gap-3 overflow-hidden rounded-lg transition-[width,height,gap,padding,background-color,color] duration-200 ease-linear lg:h-[54px]",
        // 图标态靠内边距定位（不靠 justify-center）：
        // justify 无法过渡，一旦切换图标会瞬间跳到中间，看着就是「闪一下」
        collapsed ? "lg:h-8 lg:gap-0 lg:px-0 lg:py-0" : "px-2.5 py-2",
        active
          ? "bg-[var(--color-brand-soft)] text-[var(--color-foreground)]"
          : "text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)]",
      )}
    >
      {/* 左侧激活标记（图标态隐藏，避免浮在窄栏边缘） */}
      <span
        className={cn(
          "absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-full bg-[var(--color-brand)] transition-opacity",
          active ? "opacity-100" : "opacity-0",
          collapsed && "lg:hidden",
        )}
        aria-hidden
      />
      <span
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors",
          active
            ? "bg-[var(--color-card)] text-[var(--color-brand)] shadow-xs"
            : "text-[var(--color-muted-foreground)] group-hover:text-[var(--color-foreground)]",
          collapsed && "lg:bg-transparent lg:shadow-none",
        )}
      >
        <Icon size={16} strokeWidth={1.8} />
      </span>
      <span className="sidebar-label min-w-0">
        <span className="block text-sm font-medium leading-tight">{label}</span>
        <span className="mt-0.5 block truncate text-label text-[var(--color-muted-foreground)]">
          {hint}
        </span>
      </span>
    </Link>
  );

  // 展开态也保留 Tooltip 包裹层（只禁用），保证 <Link> 不被销毁重建。
  // 否则折叠时它是个「新节点」，没有上一帧样式，宽高过渡会整体失效、直接跳变。
  return (
    <Tooltip
      side="right"
      delayDuration={120}
      disabled={!collapsed}
      content={
        collapsed ? (
          <span className="flex items-baseline gap-1.5">
            {label}
            <span className="text-[11px] font-normal opacity-60">{hint}</span>
          </span>
        ) : null
      }
    >
      {link}
    </Tooltip>
  );
}

export function Sidebar({
  mobileOpen,
  collapsed,
  onCloseMobile,
  onToggleCollapsed,
}: SidebarProps) {
  const { pathname } = useLocation();
  const isActive = (to: string) => pathname === to || pathname.startsWith(`${to}/`);

  const primaryAction = (
    <Link
      to="/analyze"
      aria-label="记录新回忆"
      className={buttonVariants({
        // justify 固定为 start：图标态靠固定内边距 + 宽度收窄对齐，
        // 换成 justify-center 会在切换瞬间把图标甩到中间（且移动端抽屉会误居中）
        className: cn(
          "w-full justify-start gap-2 overflow-hidden duration-200 ease-linear",
          collapsed && "lg:h-8 lg:w-8 lg:gap-0 lg:px-0",
        ),
      })}
    >
      <Plus size={16} strokeWidth={2} />
      <span className="sidebar-label">记录新回忆</span>
    </Link>
  );

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-[var(--z-fixed)] flex w-[264px] shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-card)]",
        // 移动端抽屉：只平移
        "transition-[translate] duration-[220ms] ease-[var(--ease-standard)]",
        // 桌面端折叠：只过渡宽度。线性 + 200ms —— 宽度变化用缓动曲线会「先冲到底再拖」，看着发弹
        "lg:relative lg:translate-x-0 lg:transition-[width] lg:duration-200 lg:ease-linear",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
        collapsed ? "lg:w-[56px]" : "lg:w-[264px]",
      )}
      data-collapsed={collapsed ? "true" : "false"}
      aria-label="侧边栏"
    >
      {/* 头部：展开态 = 品牌 + 折叠按钮；图标态 = 只留品牌标记，靠内边距对齐成一列 */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center gap-1 overflow-hidden border-b border-[var(--color-border)] px-4 transition-[padding,gap] duration-200 ease-linear",
          collapsed && "lg:gap-0 lg:px-3",
        )}
      >
        <Link
          to="/analyze"
          className={cn(
            "flex min-w-0 items-center gap-3 rounded-lg outline-offset-4 transition-[gap] duration-200 ease-linear",
            collapsed && "lg:gap-0",
          )}
          aria-label={`${APP_NAME} 首页`}
        >
          <span
            className={cn(
              "brand-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--color-brand-foreground)] shadow-[0_8px_24px_-8px_color-mix(in_srgb,var(--color-brand)_65%,transparent)] transition-all duration-200 ease-linear",
              collapsed && "lg:h-8 lg:w-8 lg:rounded-lg",
            )}
          >
            <Brain size={collapsed ? 16 : 18} strokeWidth={1.9} />
          </span>
          <span className="sidebar-label min-w-0">
            <span className="block text-[15px] font-semibold leading-tight tracking-[var(--tracking-tight)]">
              {APP_NAME}
            </span>
            <span className="mt-0.5 block text-label text-[var(--color-muted-foreground)]">
              个人长期记忆
            </span>
          </span>
        </Link>
        <div
          className={cn("ml-auto flex shrink-0 items-center", collapsed && "lg:hidden")}
        >
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-[var(--color-muted-foreground)] lg:hidden"
            onClick={onCloseMobile}
            aria-label="关闭菜单"
          >
            <X size={16} />
          </Button>
        </div>
      </div>

      {/* 主操作（图标态外包 tooltip 补文案；内边距固定，按钮自己收宽，避免居中跳位） */}
      <div className="px-3 pt-4">
        <Tooltip
          side="right"
          delayDuration={120}
          disabled={!collapsed}
          content={collapsed ? "记录新回忆" : null}
        >
          {primaryAction}
        </Tooltip>
      </div>

      {/* 导航 */}
      <nav
        className={cn(
          "flex-1 overflow-y-auto overflow-x-hidden px-3 pt-6",
          collapsed && "lg:px-3",
        )}
        aria-label="主导航"
      >
        <p className="sidebar-row">
          <span className="block px-2 pb-2 text-label font-medium uppercase tracking-[0.14em] text-[var(--color-muted-foreground)]">
            工作区
          </span>
        </p>
        <div className="space-y-1">
          {nav.map((item) => (
            <NavItem
              key={item.to}
              {...item}
              active={isActive(item.to)}
              collapsed={collapsed}
            />
          ))}
        </div>
      </nav>

      {/* 底部：外观切换 + 版本 */}
      <div
        className={cn(
          "shrink-0 space-y-3 overflow-hidden border-t border-[var(--color-border)] px-3 py-3 transition-[padding] duration-200 ease-linear",
          collapsed && "lg:py-2",
        )}
      >
        <div
          className={cn(
            "overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 transition-[padding,background-color,border-color] duration-200 ease-linear",
            collapsed && "lg:border-0 lg:bg-transparent lg:p-0",
          )}
        >
          <div className="sidebar-row">
            <div className="flex items-center justify-between px-1 pb-2">
              <span className="text-label font-medium text-[var(--color-muted-foreground)]">
                外观
              </span>
              <Sparkles size={12} className="text-[var(--color-brand)]" aria-hidden />
            </div>
          </div>
          <div className={cn(collapsed && "lg:hidden")}>
            <ThemeToggle />
          </div>
          <div className={cn("hidden", collapsed && "lg:block")}>
            <ThemeToggle compact className="lg:mx-auto lg:w-8" />
          </div>
        </div>

        <div className="sidebar-row">
          <div className="flex items-center justify-between px-1">
            <span className="text-label text-[var(--color-muted-foreground)]">
              v0.1 · 预览版
            </span>
            <span className="inline-flex items-center gap-1.5 text-label text-[var(--color-muted-foreground)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-success)]" aria-hidden />
              本地
            </span>
          </div>
        </div>
      </div>

      {/* 边缘把手：跨在右边框上，点击/悬停即折叠展开，不占任何宽度 */}
      <button
        type="button"
        onClick={onToggleCollapsed}
        tabIndex={-1}
        title={RAIL_HINT}
        aria-label={collapsed ? "展开侧边栏" : "折叠侧边栏"}
        aria-expanded={!collapsed}
        className={cn(
          "absolute inset-y-0 right-0 z-20 hidden w-4 translate-x-1/2 transition-colors duration-[var(--transition-fast)] lg:block",
          "after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] after:-translate-x-1/2 after:bg-transparent after:transition-colors after:duration-[var(--transition-fast)]",
          "hover:after:bg-[var(--color-brand)]",
          collapsed ? "cursor-e-resize" : "cursor-w-resize",
        )}
      />
    </aside>
  );
}
