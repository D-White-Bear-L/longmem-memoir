import type { CSSProperties } from "react";
import type { GlowPosition } from "@/lib/lab";
import { clamp } from "@/lib/lab";
import { cn } from "@/lib/utils";

export interface AmbientGlowProps {
  enabled?: boolean;
  /** 0 - 100 */
  intensity?: number;
  /** CSS blur(). px */
  blur?: number;
  position?: GlowPosition;
  className?: string;
}

/**
 * 环境光背景层。
 * 纯 CSS radial-gradient + blur，不拦截指针事件。
 */
export function AmbientGlow({
  enabled = true,
  intensity = 28,
  blur = 72,
  position = "top",
  className,
}: AmbientGlowProps) {
  if (!enabled) return null;

  const style = {
    opacity: clamp(intensity / 100, 0, 1),
    filter: `blur(${Math.max(0, blur)}px)`,
  } as CSSProperties;

  return (
    <div className={cn("ambient-glow-layer", className)} style={style} aria-hidden>
      <div className="ambient-glow-orb" data-position={position} />
      <div className="ambient-glow-orb ambient-glow-orb--secondary" />
    </div>
  );
}
