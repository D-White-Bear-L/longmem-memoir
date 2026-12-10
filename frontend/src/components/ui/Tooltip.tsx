import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Tooltip.Provider 封装：统一默认延迟。 */
export function TooltipProvider(
  props: ComponentPropsWithoutRef<typeof TooltipPrimitive.Provider>,
) {
  return <TooltipPrimitive.Provider delayDuration={200} {...props} />;
}

const TooltipRoot = TooltipPrimitive.Root;
const TooltipTrigger = TooltipPrimitive.Trigger;

const TooltipContent = forwardRef<
  ElementRef<typeof TooltipPrimitive.Content>,
  ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 6, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        "z-[var(--z-tooltip)] overflow-hidden rounded-md bg-[var(--color-foreground)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-background)] shadow-md animate-scale-in",
        className,
      )}
      {...props}
    />
  </TooltipPrimitive.Portal>
));
TooltipContent.displayName = "TooltipContent";

export { TooltipRoot, TooltipTrigger, TooltipContent };

/** 便捷封装：Tooltip 包裹任意子元素（会自带 Provider）。 */
export interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
  side?: ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>["side"];
  align?: ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>["align"];
  delayDuration?: number;
  className?: string;
  /**
   * 禁用但不卸载：保持 Tooltip 包裹层常驻。
   * 形如 `cond ? <Tooltip>{x}</Tooltip> : x` 的写法会让子元素在切换时被销毁重建，
   * 而重建的 DOM 没有「上一帧的样式」，所有 transition 都不会触发（折叠侧边栏踩过）。
   */
  disabled?: boolean;
}

export function Tooltip({
  content,
  children,
  side = "top",
  align = "center",
  delayDuration = 200,
  className,
  disabled = false,
}: TooltipProps) {
  if (!content && !disabled) return <>{children}</>;
  return (
    <TooltipProvider delayDuration={delayDuration}>
      <TooltipRoot open={disabled ? false : undefined}>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        {content ? (
          <TooltipContent side={side} align={align} className={className}>
            {content}
          </TooltipContent>
        ) : null}
      </TooltipRoot>
    </TooltipProvider>
  );
}
