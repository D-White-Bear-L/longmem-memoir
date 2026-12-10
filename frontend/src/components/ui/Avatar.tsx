import { useState } from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { User } from "lucide-react";
import { cn } from "@/lib/utils";

const avatarSizes = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-14 w-14 text-base",
} as const;

export interface AvatarProps {
  /** 图片地址；加载失败时回退到姓名首字或默认图标 */
  src?: string;
  alt?: string;
  /** 无图时显示的用户名/姓名 */
  name?: string;
  size?: keyof typeof avatarSizes;
  className?: string;
}

export function Avatar({ src, alt, name, size = "md", className }: AvatarProps) {
  const [broken, setBroken] = useState(false);
  const showImage = Boolean(src) && !broken;
  const initials = name?.trim().slice(0, 1).toUpperCase();

  return (
    <AvatarPrimitive.Root
      className={cn(
        "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full bg-[var(--color-muted)] text-[var(--color-muted-foreground)]",
        avatarSizes[size],
        className,
      )}
    >
      {showImage && (
        <AvatarPrimitive.Image
          src={src}
          alt={alt ?? name ?? "avatar"}
          onError={() => setBroken(true)}
          className="aspect-square h-full w-full object-cover"
        />
      )}
      <AvatarPrimitive.Fallback className="flex h-full w-full items-center justify-center font-medium">
        {initials ?? <User className="h-1/2 w-1/2" strokeWidth={1.5} />}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
