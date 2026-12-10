import { Toaster as SonnerToaster, toast } from "sonner";
import type { ComponentProps } from "react";

type SonnerProps = ComponentProps<typeof SonnerToaster>;
type Theme = NonNullable<SonnerProps["theme"]>;

/** 全局 Toaster。放在布局根部；业务代码用 `toast.success(...)` 等触发。 */
export function Toaster(props: SonnerProps) {
  return (
    <SonnerToaster
      position={props.position ?? "top-center"}
      theme={props.theme}
      toastOptions={{
        classNames: {
          toast:
            "!rounded-lg !border !border-[var(--color-border)] !bg-[var(--color-card)] !text-[var(--color-card-foreground)] !shadow-lg !font-sans",
          description: "!text-[var(--color-muted-foreground)]",
          actionButton: "!bg-[var(--color-primary)] !text-[var(--color-primary-foreground)]",
          cancelButton: "!bg-[var(--color-muted)] !text-[var(--color-foreground)]",
        },
      }}
      {...props}
    />
  );
}

export { toast };

export type { Theme };
