import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import type { LabParams } from "@/lib/lab";
import { useThemeMode } from "@/lib/theme";
import { ProductMock } from "@/components/design-lab/ProductMock";
import { PreviewStage } from "@/components/design-lab/PreviewStage";
import {
  ThemePreviewToggle,
  type PreviewTheme,
} from "@/components/design-lab/ThemePreviewToggle";

export function ProductPreviewSection({ params }: { params: LabParams }) {
  const mode = useThemeMode();
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>(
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
            极简界面 + 静态 Mock 数据，不接入业务 API
          </span>
        </div>

        <ThemePreviewToggle value={previewTheme} onChange={setPreviewTheme} />
      </div>

      <ProductMock theme={previewTheme} params={params} />

      <p className="text-label text-[var(--color-muted-foreground)]">
        切换 Light / Dark，检查同一套极简界面与 AI 输入框在双主题下的层次和对比。
      </p>
    </PreviewStage>
  );
}
