import { Badge } from "@/components/ui/Badge";
import { GlassPanel, type GlassVariant } from "@/components/effects/GlassPanel";
import type { LabParams } from "@/lib/lab";
import { PreviewStage } from "@/components/design-lab/PreviewStage";

const specimens: {
  variant: GlassVariant;
  name: string;
  description: string;
  body: string;
  meta: string;
}[] = [
  {
    variant: "standard",
    name: "Standard Glass",
    description: "默认玻璃材质：半透明卡片 + 中等模糊。",
    body: "周六 · 河畔咖啡",
    meta: "语音 4 段 · 人物 2 位",
  },
  {
    variant: "frosted",
    name: "Frosted Glass",
    description: "更高模糊与更低填充，适合叠在复杂背景上。",
    body: "人物 · 小李",
    meta: "上次见面：周六 18:20",
  },
  {
    variant: "soft",
    name: "Soft Glass",
    description: "低模糊、高不透明度，优先保证可读性。",
    body: "今日片段",
    meta: "12 个事件 · 4 段视频",
  },
  {
    variant: "floating",
    name: "Floating Glass",
    description: "更强阴影，强调与背景之间的悬浮关系。",
    body: "正在分析",
    meta: "已提取 3 / 5 个事件",
  },
  {
    variant: "gradient",
    name: "Gradient Border",
    description: "1px 品牌渐变描边，只用于少量重点卡片。",
    body: "AI 回忆",
    meta: "「上周我见过谁？」",
  },
];

export function GlassSection({ params }: { params: LabParams }) {
  return (
    <PreviewStage params={params} className="min-h-[560px]" contentClassName="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">Glass Materials</Badge>
        <span className="text-caption text-[var(--color-muted-foreground)]">
          背景层次、模糊与边框都由右侧参数实时控制
        </span>
      </div>

      <div className="relative">
        <div className="lab-glass-decor" aria-hidden>
          <div className="lab-glass-blob-a" />
          <div className="lab-glass-blob-b" />
        </div>
        <div
          className="pointer-events-none absolute -top-8 right-0 select-none text-[6rem] font-semibold leading-none tracking-[-0.06em] text-[var(--color-foreground)] opacity-[0.045] sm:text-[8rem]"
          aria-hidden
        >
          MEMOIR
        </div>

        <div className="relative grid gap-4 sm:grid-cols-2">
          {specimens.map((specimen) => (
            <GlassPanel
              key={specimen.variant}
              variant={specimen.variant}
              opacity={params.glassOpacity}
              blur={params.glassBlur}
              borderOpacity={params.glassBorderOpacity}
              shadow={params.glassShadow}
              tint={params.glassTint}
              wrapperClassName={specimen.variant === "gradient" ? "sm:col-span-2" : undefined}
              className={specimen.variant === "gradient" ? "p-5 sm:p-6" : "p-4 sm:p-5"}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-label uppercase tracking-[0.14em] text-[var(--color-muted-foreground)]">
                    {specimen.name}
                  </p>
                  <p className="mt-1.5 text-body font-medium">{specimen.body}</p>
                  <p className="mt-1 text-caption leading-5 text-[var(--color-muted-foreground)]">
                    {specimen.description}
                  </p>
                </div>
                <Badge variant="outline" className="shrink-0">
                  Glass
                </Badge>
              </div>
              <p className="mt-4 border-t border-[var(--color-border)] pt-2.5 text-label text-[var(--color-muted-foreground)]">
                {specimen.meta}
              </p>
            </GlassPanel>
          ))}
        </div>
      </div>

      <p className="text-label text-[var(--color-muted-foreground)]">
        Light 主题使用较低的白色填充与更淡的边框；Dark 主题提高边框和阴影可见度，避免玻璃失去边界。
      </p>
    </PreviewStage>
  );
}
