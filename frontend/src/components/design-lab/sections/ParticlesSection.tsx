import { Badge } from "@/components/ui/Badge";
import { GlassPanel } from "@/components/effects/GlassPanel";
import type { LabParams } from "@/lib/lab";
import { PreviewStage } from "@/components/design-lab/PreviewStage";

export function ParticlesSection({ params }: { params: LabParams }) {
  return (
    <PreviewStage
      params={params}
      className="min-h-[520px]"
      contentClassName="flex min-h-[440px] flex-col justify-between gap-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="secondary">Particles & Lighting</Badge>
        <span className="text-caption tabular-nums text-[var(--color-muted-foreground)]">
          {params.particleEnabled ? params.particleCount : 0} particles · ×
          {params.particleSpeed.toFixed(2)} · {Math.round(params.particleOpacity * 100)}% opacity
        </span>
      </div>

      <GlassPanel
        variant="frosted"
        opacity={params.glassOpacity}
        blur={params.glassBlur}
        borderOpacity={params.glassBorderOpacity}
        shadow={params.glassShadow}
        tint={params.glassTint}
        className="max-w-lg p-5"
      >
        <h3 className="text-title font-semibold tracking-[var(--tracking-tight)]">
          粒子是背景，不是主角
        </h3>
        <p className="mt-2 text-caption leading-6 text-[var(--color-muted-foreground)]">
          移动鼠标查看 Spotlight；右侧可以实时调整粒子数量、速度、大小与透明度。Canvas 不接收指针事件，不会挡住按钮或输入框。
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            { label: "数量", value: String(params.particleCount) },
            { label: "速度", value: `×${params.particleSpeed.toFixed(2)}` },
            { label: "大小", value: `${params.particleSize.toFixed(1)}px` },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-card)_62%,transparent)] px-2.5 py-2"
            >
              <p className="text-label text-[var(--color-muted-foreground)]">{item.label}</p>
              <p className="mt-0.5 text-sm font-medium tabular-nums">{item.value}</p>
            </div>
          ))}
        </div>
      </GlassPanel>

      <div className="grid gap-2 sm:grid-cols-[1.25fr_1fr]">
        <div className="lab-gradient-light rounded-xl border border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-card)_38%,transparent)] p-3">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-brand)]" aria-hidden />
            <p className="text-label uppercase tracking-[0.14em] text-[var(--color-muted-foreground)]">
              Gradient Light
            </p>
          </div>
          <p className="mt-1 text-caption leading-5">
            低饱和品牌渐变缓慢漂移，只作为背景光，不影响阅读。
          </p>
        </div>
        <div className="rounded-xl border border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-card)_72%,transparent)] p-3">
          <div className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-brand-2)]" aria-hidden />
            <p className="text-label uppercase tracking-[0.14em] text-[var(--color-muted-foreground)]">
              Mouse Spotlight
            </p>
          </div>
          <p className="mt-1 text-caption leading-5">
            在预览区移动鼠标查看柔和光斑；移动端自动降低粒子数量。
          </p>
        </div>
      </div>
    </PreviewStage>
  );
}
