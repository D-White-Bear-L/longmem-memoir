import { type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SpotlightProps {
  enabled?: boolean;
  /** 光斑半径，px */
  radius?: number;
  /** 光斑强度，百分比 */
  intensity?: number;
  className?: string;
  children: ReactNode;
}

/**
 * 跟随鼠标的柔和光斑层。
 * 只通过 CSS Variables 更新位置，不触发 React 重渲染；
 * 光斑层 pointer-events: none，不阻挡内容交互。
 */
export function Spotlight({
  enabled = true,
  radius = 460,
  intensity = 16,
  className,
  children,
}: SpotlightProps) {
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!enabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  };

  return (
    <div className={cn("spotlight-wrap relative", className)} onPointerMove={onPointerMove}>
      {enabled && (
        <div
          className="spotlight-layer pointer-events-none absolute inset-0 z-0"
          style={
            {
              "--spot-radius": `${radius}px`,
              "--spot-intensity": `${intensity}%`,
            } as CSSProperties
          }
          aria-hidden
        />
      )}
      <div className="relative z-[1]">{children}</div>
    </div>
  );
}
