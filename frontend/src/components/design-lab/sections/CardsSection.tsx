import { ArrowUpRight, Check, Clock3, Film, Loader2, MessageCircle, Mic } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { GlassPanel } from "@/components/effects/GlassPanel";
import { GradientBorder } from "@/components/effects/GradientBorder";
import type { LabParams } from "@/lib/lab";
import { PreviewStage } from "@/components/design-lab/PreviewStage";

function SurfaceLabel({ children }: { children: string }) {
  return (
    <p className="text-label uppercase tracking-[0.14em] text-[var(--color-muted-foreground)]">
      {children}
    </p>
  );
}

export function CardsSection({ params }: { params: LabParams }) {
  return (
    <PreviewStage params={params} className="min-h-[560px]" contentClassName="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary">Cards & Surfaces</Badge>
        <span className="text-caption text-[var(--color-muted-foreground)]">
          静态 Mock 数据，仅用于视觉演示，不接入业务 API
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Standard */}
        <Card className="p-5">
          <div className="flex items-center justify-between gap-2">
            <SurfaceLabel>Standard Card</SurfaceLabel>
            <span className="text-label tabular-nums text-[var(--color-muted-foreground)]">
              周六 18:20
            </span>
          </div>
          <h3 className="mt-3 text-body font-semibold">河畔咖啡 · 与小李</h3>
          <p className="mt-1.5 text-caption leading-6 text-[var(--color-muted-foreground)]">
            聊了论文进度和暑假旅行计划，店里放了很轻的爵士乐。
          </p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            <Badge variant="outline">语音</Badge>
            <Badge variant="outline">人物</Badge>
          </div>
        </Card>

        {/* Elevated */}
        <Card className="p-5 shadow-lg">
          <SurfaceLabel>Elevated Card</SurfaceLabel>
          <div className="mt-3 flex items-center gap-3">
            <Avatar name="李" size="md" />
            <div className="min-w-0">
              <p className="text-body font-semibold leading-tight">小李</p>
              <p className="mt-0.5 text-label text-[var(--color-muted-foreground)]">
                朋友 · 上次见面 4 天前
              </p>
            </div>
            <Badge variant="success" className="ml-auto">
              已确认
            </Badge>
          </div>
          <p className="mt-4 text-caption leading-6 text-[var(--color-muted-foreground)]">
            出现在 6 段视频中，最近一次在河畔咖啡。
          </p>
        </Card>

        {/* Glass */}
        <GlassPanel
          variant="frosted"
          opacity={params.glassOpacity}
          blur={params.glassBlur}
          borderOpacity={params.glassBorderOpacity}
          shadow={params.glassShadow}
          tint={params.glassTint}
          className="p-5"
        >
          <SurfaceLabel>Glass Card</SurfaceLabel>
          <div className="mt-3 flex items-center gap-2.5">
            <span className="brand-gradient flex h-9 w-9 items-center justify-center rounded-xl text-[var(--color-brand-foreground)]">
              <Film size={16} strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">IMG_0432.MOV</p>
              <p className="text-label text-[var(--color-muted-foreground)]">12:48 · 4 段语音</p>
            </div>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--color-foreground)_10%,transparent)]">
            <div className="brand-gradient h-full w-[62%] rounded-full" />
          </div>
          <p className="mt-2 text-label text-[var(--color-muted-foreground)]">
            已提取 3 / 5 个事件
          </p>
        </GlassPanel>

        {/* Interactive */}
        <Card className="lab-card-interactive cursor-pointer border-[var(--color-border)] p-5">
          <div className="flex items-center justify-between gap-2">
            <SurfaceLabel>Interactive Card</SurfaceLabel>
            <ArrowUpRight size={14} className="text-[var(--color-muted-foreground)]" />
          </div>
          <div className="mt-3 flex items-center gap-2 text-label text-[var(--color-muted-foreground)]">
            <Clock3 size={13} />
            18:20 · 时间线事件
          </div>
          <h3 className="mt-2 text-body font-semibold">到达河畔咖啡</h3>
          <p className="mt-1.5 text-caption leading-6 text-[var(--color-muted-foreground)]">
            与小李在靠窗的位置坐下，点了两杯手冲。
          </p>
          <Button variant="outline" size="sm" className="mt-4">
            查看详情
          </Button>
        </Card>

        {/* Gradient border */}
        <GradientBorder className="sm:col-span-2 xl:col-span-1">
          <div className="p-5">
            <SurfaceLabel>Gradient Border</SurfaceLabel>
            <div className="mt-3 flex items-start gap-2.5">
              <MessageCircle size={15} className="mt-0.5 text-[var(--color-brand)]" />
              <div className="min-w-0 space-y-2">
                <p className="text-sm font-medium">上周我见过谁？</p>
                <p className="text-caption leading-6 text-[var(--color-muted-foreground)]">
                  上周六 18:20，你在河畔咖啡见过小李。当时聊了论文和旅行。
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-2.5 py-1.5 text-label text-[var(--color-muted-foreground)]">
              <Mic size={12} />
              继续追问这段记忆…
            </div>
          </div>
        </GradientBorder>

        {/* Nested surface */}
        <Card className="p-5">
          <SurfaceLabel>Nested Surface</SurfaceLabel>
          <div className="mt-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-muted)] p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium">正在构建记忆</p>
              <Badge variant="warning">处理中</Badge>
            </div>
            <ul className="mt-3 space-y-2">
              <li className="flex items-center gap-2 text-label text-[var(--color-muted-foreground)]">
                <Check size={12} className="text-[var(--color-success)]" />
                抽帧与场景识别
              </li>
              <li className="flex items-center gap-2 text-label text-[var(--color-muted-foreground)]">
                <Check size={12} className="text-[var(--color-success)]" />
                语音转写
              </li>
              <li className="flex items-center gap-2 text-label text-[var(--color-foreground)]">
                <Loader2 size={12} className="animate-spin text-[var(--color-brand)]" />
                事件合并
              </li>
            </ul>
          </div>
        </Card>
      </div>
    </PreviewStage>
  );
}
