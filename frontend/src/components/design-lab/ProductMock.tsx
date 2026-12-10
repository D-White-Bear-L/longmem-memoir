import {
  Brain,
  Camera,
  Clock3,
  Film,
  MapPin,
  Mic,
  Plus,
  ScanEye,
  Search,
  Send,
  Sparkles,
  UploadCloud,
  User,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { GlassPanel } from "@/components/effects/GlassPanel";
import { GradientBorder } from "@/components/effects/GradientBorder";
import { ParticleBackground } from "@/components/effects/ParticleBackground";
import type { LabParams } from "@/lib/lab";
import { cn } from "@/lib/utils";

type MockTheme = "light" | "dark";

const mockNav = [
  { label: "视频分析", icon: ScanEye, active: false },
  { label: "记忆检索", icon: Brain, active: true },
  { label: "实时感知", icon: Camera, active: false },
];

const mockStats = [
  { label: "视频", value: "12", hint: "本周 +3" },
  { label: "事件", value: "38", hint: "已确认 31" },
  { label: "时长", value: "4h26m", hint: "本地处理" },
];

const mockTimeline = [
  {
    time: "18:20",
    title: "到达河畔咖啡",
    meta: "与小李 · 位置识别",
    icon: MapPin,
    done: true,
  },
  {
    time: "18:42",
    title: "讨论论文进度",
    meta: "4 段语音 · 已转写",
    icon: Mic,
    done: true,
  },
  {
    time: "19:05",
    title: "聊到暑期旅行",
    meta: "2 位人物 · 待确认",
    icon: User,
    done: false,
  },
];

export function ProductMock({ theme, params }: { theme: MockTheme; params: LabParams }) {
  const motionOn = params.motionEnabled && !params.reducedMotionPreview;

  return (
    <div
      data-theme={theme}
      className="lab-mock relative overflow-hidden rounded-xl border border-[var(--color-border)] text-[var(--color-foreground)] shadow-sm"
    >
      {/* 环境氛围：多层渐变 + 网格 + 两组环境光 */}
      <div className="lab-mock-bg" aria-hidden />
      <div className="lab-mock-grid" aria-hidden />
      <div className="lab-mock-orb lab-mock-orb-a" aria-hidden />
      <div className="lab-mock-orb lab-mock-orb-b" aria-hidden />

      {/* 背景粒子：数量随参数变化，移动端自动减少 */}
      <ParticleBackground
        key={theme}
        enabled={params.particleEnabled}
        count={Math.min(30, Math.max(8, Math.round(params.particleCount * 0.5)))}
        speed={params.particleSpeed}
        size={params.particleSize}
        opacity={params.particleOpacity * 0.8}
        paused={!motionOn}
        className="z-[1]"
      />

      {/* 窗口栏 */}
      <div className="relative z-[2] flex items-center gap-1.5 border-b border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-card)_56%,transparent)] px-3 py-2 backdrop-blur-md">
        <span className="h-2 w-2 rounded-full bg-[var(--color-destructive)]/70" aria-hidden />
        <span className="h-2 w-2 rounded-full bg-[var(--color-warning)]/70" aria-hidden />
        <span className="h-2 w-2 rounded-full bg-[var(--color-success)]/70" aria-hidden />
        <span className="ml-2 truncate text-label text-[var(--color-muted-foreground)]">
          memoir.app / memory
        </span>
        <Badge variant="outline" className="ml-auto shrink-0 uppercase">
          {theme}
        </Badge>
      </div>

      <div className="relative z-[2] flex min-h-[430px]">
        {/* 玻璃侧边栏（背景环境光透过模糊可见） */}
        <aside className="lab-mock-sidebar flex w-[52px] shrink-0 flex-col border-r border-[var(--color-border)] p-2 sm:w-[128px] sm:p-3">
          <div className="flex items-center gap-2 px-1">
            <span className="brand-gradient flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[var(--color-brand-foreground)]">
              <Brain size={13} strokeWidth={1.9} />
            </span>
            <span className="hidden truncate text-sm font-semibold sm:block">Memoir</span>
          </div>

          <div className="mt-4 space-y-1">
            {mockNav.map(({ label, icon: Icon, active }) => (
              <div
                key={label}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-md px-1.5 py-1.5 text-label sm:justify-start",
                  active
                    ? "bg-[var(--color-brand-soft)] font-medium text-[var(--color-foreground)]"
                    : "text-[var(--color-muted-foreground)]",
                )}
              >
                <Icon
                  size={13}
                  strokeWidth={1.8}
                  className={cn(active && "text-[var(--color-brand)]")}
                />
                <span className="hidden truncate sm:block">{label}</span>
              </div>
            ))}
          </div>

          <div className="mt-auto hidden px-1 sm:block">
            <div className="rounded-md border border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-card)_38%,transparent)] p-1.5">
              <p className="text-label text-[var(--color-muted-foreground)]">索引状态</p>
              <p className="mt-0.5 flex items-center gap-1 text-label">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-success)]" aria-hidden />
                本地 · 已同步
              </p>
            </div>
          </div>
        </aside>

        {/* 主内容 */}
        <div className="min-w-0 flex-1 p-3 sm:p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-label uppercase tracking-[0.16em] text-[var(--color-muted-foreground)]">
                Memoir · 记忆检索
              </p>
              <h3 className="mt-1 text-title font-semibold leading-tight tracking-[var(--tracking-tight)] sm:text-lg">
                找回你的生活片段
              </h3>
              <p className="mt-0.5 text-label text-[var(--color-muted-foreground)]">
                视频、语音与地点都在本地索引
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button size="sm" className="hidden sm:inline-flex">
                <Plus size={13} strokeWidth={2} />
                记录新回忆
              </Button>
              <Avatar name="我" size="sm" className="h-7 w-7 text-label" />
            </div>
          </div>

          {/* 检索输入 */}
          <div className="mt-3 flex items-center gap-2 rounded-lg border border-[var(--color-input)] bg-[color-mix(in_srgb,var(--color-card)_64%,transparent)] px-2.5 py-2 text-label backdrop-blur-md">
            <Search size={13} className="shrink-0 text-[var(--color-muted-foreground)]" />
            <span className="truncate text-[var(--color-foreground)]">
              上周我在哪里见过小李？
            </span>
            <Badge variant="outline" className="ml-auto hidden shrink-0 sm:inline-flex">
              <Mic size={10} />
              语音
            </Badge>
          </div>

          {/* 统计卡片：实心表面，不做玻璃，保持层级 */}
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {mockStats.map((stat) => (
              <div
                key={stat.label}
                className="lab-mock-surface rounded-lg border border-[var(--color-border)] px-2 py-1.5"
              >
                <p className="text-label text-[var(--color-muted-foreground)]">{stat.label}</p>
                <p className="mt-0.5 text-sm font-semibold tabular-nums">{stat.value}</p>
                <p className="hidden text-label text-[var(--color-muted-foreground)] sm:block">
                  {stat.hint}
                </p>
              </div>
            ))}
          </div>

          {/* 视频上传区域：渐变描边 + 玻璃内层，背后能看到粒子与光 */}
          <GradientBorder className="mt-2.5" innerClassName="lab-mock-upload">
            <div className="flex flex-wrap items-center gap-2.5 p-2.5 sm:p-3">
              <span className="brand-gradient flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--color-brand-foreground)]">
                <UploadCloud size={15} strokeWidth={1.9} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-caption font-medium">拖入视频，开始生成记忆</p>
                <p className="mt-0.5 truncate text-label text-[var(--color-muted-foreground)]">
                  MOV / MP4 · 支持批量 · 仅在本机处理
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Badge variant="outline" className="hidden sm:inline-flex">
                  进行中 2
                </Badge>
                <Button size="sm" variant="outline">
                  选择文件
                </Button>
              </div>
            </div>
          </GradientBorder>

          {/* 时间线（实心）+ AI 对话（玻璃） */}
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            <div className="lab-mock-surface rounded-lg border border-[var(--color-border)] p-2.5 sm:p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-caption font-medium">记忆时间线</p>
                <Badge variant="outline">周六</Badge>
              </div>
              <ul className="mt-2 space-y-2">
                {mockTimeline.map(({ time, title, meta, icon: Icon, done }) => (
                  <li key={title} className="flex min-w-0 items-start gap-2">
                    <span
                      className={cn(
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                        done
                          ? "bg-[var(--color-brand-soft)] text-[var(--color-brand)]"
                          : "bg-[var(--color-muted)] text-[var(--color-muted-foreground)]",
                      )}
                    >
                      <Icon size={11} strokeWidth={1.8} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <p className="truncate text-label font-medium">{title}</p>
                        <span className="shrink-0 text-label tabular-nums text-[var(--color-muted-foreground)]">
                          {time}
                        </span>
                      </div>
                      <p className="truncate text-label text-[var(--color-muted-foreground)]">
                        {meta}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <GlassPanel
              variant="frosted"
              opacity={params.glassOpacity}
              blur={params.glassBlur}
              borderOpacity={params.glassBorderOpacity}
              shadow={params.glassShadow}
              tint={params.glassTint}
              className="flex flex-col p-2.5 sm:p-3"
            >
              <div className="flex items-center gap-1.5">
                <Sparkles size={12} className="text-[var(--color-brand)]" />
                <p className="text-caption font-medium">AI 记忆助手</p>
                <Badge variant="outline" className="ml-auto">
                  Glass
                </Badge>
              </div>

              <div className="mt-2 space-y-1.5">
                <p className="ml-auto w-fit max-w-[92%] rounded-lg rounded-br-sm bg-[var(--color-secondary)] px-2 py-1.5 text-label text-[var(--color-secondary-foreground)]">
                  上周我见过谁？
                </p>
                <p className="w-fit max-w-[96%] rounded-lg rounded-bl-sm border border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-card)_82%,transparent)] px-2 py-1.5 text-label leading-5">
                  上周六 18:20，你在河畔咖啡见过小李。
                </p>
              </div>

              <div className="mt-2 flex items-center gap-1 text-label text-[var(--color-muted-foreground)]">
                <MapPin size={10} className="shrink-0" />
                <span className="truncate">来源：12/05 18:20 · 河畔咖啡</span>
              </div>

              <div className="mt-auto flex items-center gap-1.5 rounded-md border border-[var(--color-input)] bg-[color-mix(in_srgb,var(--color-card)_76%,transparent)] px-2 py-1.5 text-label text-[var(--color-muted-foreground)]">
                <Mic size={11} />
                继续追问…
                <Send size={11} className="ml-auto text-[var(--color-brand)]" />
              </div>
            </GlassPanel>
          </div>
        </div>
      </div>

      {/* 视频文件的浮层提示：让上传区与画面有层次关系 */}
      <div className="pointer-events-none absolute bottom-3 right-3 z-[3] hidden items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-card)_78%,transparent)] px-2 py-1 text-label shadow-sm backdrop-blur-md sm:flex">
        <Film size={11} className="text-[var(--color-brand)]" />
        IMG_0432.MOV 已分析
        <Clock3 size={10} className="text-[var(--color-muted-foreground)]" />
        12:48
      </div>
    </div>
  );
}
