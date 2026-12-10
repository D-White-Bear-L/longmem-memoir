import { Badge } from "@/components/ui/Badge";
import { GlassPanel } from "@/components/effects/GlassPanel";
import type { LabParams } from "@/lib/lab";
import { useThemeMode } from "@/lib/theme";
import { PreviewStage } from "@/components/design-lab/PreviewStage";

const swatches = [
  { label: "Background", token: "--color-background" },
  { label: "Card", token: "--color-card" },
  { label: "Muted", token: "--color-muted" },
  { label: "Brand", token: "--color-brand" },
  { label: "Success", token: "--color-success" },
];

const layers = [
  {
    name: "Base surface",
    description: "页面底色与多层 radial-gradient，决定整体冷暖。",
  },
  {
    name: "Ambient glow",
    description: "大半径低透明度品牌色，只在高光区域出现。",
  },
  {
    name: "Spotlight",
    description: "鼠标光斑只做轻微提亮，不影响内容与操作。",
  },
  {
    name: "Surface",
    description: "卡片承担信息层级，玻璃只用于需要强调的层。",
  },
];

export function AtmosphereSection({ params }: { params: LabParams }) {
  const mode = useThemeMode();

  return (
    <PreviewStage
      params={params}
      showSpotlight
      className="min-h-[520px]"
      contentClassName="space-y-5"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">Theme & Atmosphere</Badge>
        <span className="text-caption text-[var(--color-muted-foreground)]">
          当前主题：{mode === "dark" ? "Dark" : mode === "light" ? "Light" : "System"}
        </span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        <GlassPanel
          variant="frosted"
          opacity={params.glassOpacity}
          blur={params.glassBlur}
          borderOpacity={params.glassBorderOpacity}
          shadow={params.glassShadow}
          tint={params.glassTint}
          className="p-5"
        >
          <p className="text-label uppercase tracking-[0.16em] text-[var(--color-muted-foreground)]">
            Memory snapshot
          </p>
          <h3 className="mt-2 text-title font-semibold tracking-[var(--tracking-tight)]">
            周六 · 河畔咖啡
          </h3>
          <p className="mt-2 text-caption leading-6 text-[var(--color-muted-foreground)]">
            和小李聊了论文与旅行。玻璃卡片下方有渐变与环境光，文字依然保持清晰。
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Badge>已确认</Badge>
            <Badge variant="outline">语音 4 段</Badge>
            <Badge variant="outline">人物 2 位</Badge>
          </div>
        </GlassPanel>

        <div className="space-y-2.5">
          {layers.map((layer, index) => (
            <div
              key={layer.name}
              className="flex gap-3 rounded-xl border border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-card)_72%,transparent)] p-3"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-muted)] text-label font-semibold text-[var(--color-muted-foreground)]">
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="text-caption font-medium">{layer.name}</p>
                <p className="mt-0.5 text-label leading-5 text-[var(--color-muted-foreground)]">
                  {layer.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {swatches.map((swatch) => (
          <div
            key={swatch.token}
            className="rounded-xl border border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-card)_80%,transparent)] p-2"
          >
            <div
              className="h-9 rounded-md border border-[var(--color-border)]"
              style={{ background: `var(${swatch.token})` }}
            />
            <p className="mt-1.5 text-label text-[var(--color-muted-foreground)]">{swatch.label}</p>
          </div>
        ))}
      </div>
    </PreviewStage>
  );
}
