import {
  forwardRef,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import type { GlassTint } from "@/lib/lab";
import { GradientBorder } from "@/components/effects/GradientBorder";
import { cn } from "@/lib/utils";

export type GlassVariant = "standard" | "frosted" | "soft" | "floating" | "gradient";

export interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  variant?: GlassVariant;
  /** 背景填充不透明度 0 - 1 */
  opacity?: number;
  /** backdrop blur，px */
  blur?: number;
  /** 边框不透明度 0 - 1 */
  borderOpacity?: number;
  /** 阴影强度 0 - 100 */
  shadow?: number;
  tint?: GlassTint;
  /** gradient 变体外层容器样式（布局用） */
  wrapperClassName?: string;
  children?: ReactNode;
}

/**
 * 玻璃材质。
 * 必需有实际背景层次（gradient / glow / 内容）衬托；
 * 不支持 backdrop-filter 时自动提高背景不透明度作为降级。
 */
export const GlassPanel = forwardRef<HTMLDivElement, GlassPanelProps>(
  (
    {
      variant = "standard",
      opacity = 0.62,
      blur = 16,
      borderOpacity = 0.8,
      shadow = 46,
      tint = "neutral",
      wrapperClassName,
      className,
      children,
      style,
      ...props
    },
    ref,
  ) => {
    const effectiveBlur =
      variant === "frosted" ? blur * 1.6 : variant === "soft" ? Math.max(2, blur * 0.35) : blur;
    const effectiveOpacity =
      variant === "frosted"
        ? opacity * 0.75
        : variant === "soft"
          ? Math.min(0.95, opacity + 0.22)
          : opacity;
    const effectiveShadow = variant === "floating" ? shadow * 1.6 : shadow;

    const vars = {
      "--glass-opacity": effectiveOpacity,
      "--glass-blur": `${effectiveBlur}px`,
      "--glass-border": borderOpacity,
      "--glass-shadow": effectiveShadow,
    } as CSSProperties;

    const panel = (
      <div
        ref={ref}
        className={cn("glass-panel", className)}
        data-tint={tint}
        style={{ ...vars, ...style }}
        {...props}
      >
        {children}
      </div>
    );

    if (variant === "gradient") {
      return (
        <GradientBorder className={cn("h-full", wrapperClassName)} innerClassName="bg-transparent">
          {panel}
        </GradientBorder>
      );
    }

    return panel;
  },
);
GlassPanel.displayName = "GlassPanel";
