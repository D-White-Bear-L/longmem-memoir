import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { LabParams } from "@/lib/lab";
import { useThemeMode } from "@/lib/theme";
import { ProductMock } from "@/components/design-lab/ProductMock";
import { PreviewStage } from "@/components/design-lab/PreviewStage";
import { cn } from "@/lib/utils";

export function ProductPreviewSection({ params }: { params: LabParams }) {
  const mode = useThemeMode();
  const [previewTheme, setPreviewTheme] = useState<"light" | "dark">(
    mode === "dark" ? "dark" : "light",
  );

  return (
    <PreviewStage
      params={params}
      className="min-h-[620px]"
      contentClassName="space-y-4"
      showParticles={false}
      showSpotlight={false}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Badge variant="secondary">Real Product Preview</Badge>
          <span className="text-caption text-[var(--color-muted-foreground)]">
            组合效果 + 静态 Mock 数据，不接入业务 API
          </span>
        </div>

        <div
          role="group"
          aria-label="预览主题"
          className="flex items-center gap-0.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] p-0.5"
        >
          {(
            [
              { value: "light", label: "Light", icon: Sun },
              { value: "dark", label: "Dark", icon: Moon },
            ] as const
          ).map(({ value, label, icon: Icon }) => {
            const active = previewTheme === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => setPreviewTheme(value)}
                className={cn(
                  "inline-flex h-7 items-center gap-1 rounded-[6px] px-2.5 text-label font-medium transition-colors duration-[var(--transition-fast)]",
                  active
                    ? "bg-[var(--color-raised)] text-[var(--color-foreground)] shadow-xs"
                    : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]",
                )}
              >
                <Icon size={12} strokeWidth={1.9} />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <ProductMock theme={previewTheme} params={params} />

      <p className="text-label text-[var(--color-muted-foreground)]">
        切换到 Light / Dark 检查同一套组合在双主题下的层级、对比度与背景光效是否协调。
      </p>
    </PreviewStage>
  );
}
