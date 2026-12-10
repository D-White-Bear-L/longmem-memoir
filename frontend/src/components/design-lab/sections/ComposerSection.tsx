import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ThemePreviewToggle, type PreviewTheme } from "@/components/design-lab/ThemePreviewToggle";
import { LiquidComposer, type ComposerState } from "@/components/effects/LiquidComposer";
import type { LabParams } from "@/lib/lab";
import { useThemeMode } from "@/lib/theme";
import { PreviewStage } from "@/components/design-lab/PreviewStage";

const STATE_OPTIONS = [
  { value: "idle", label: "空闲" },
  { value: "focus", label: "聚焦" },
  { value: "thinking", label: "思考" },
  { value: "generating", label: "生成" },
] as const;

const STATE_COPY: Record<ComposerState, { name: string; description: string }> = {
  idle: {
    name: "Idle",
    description: "粒子缓慢流动，光效保持柔和；输入框仍是页面里最安静的存在。",
  },
  focus: {
    name: "Focus",
    description: "点击输入框后边缘流光与内部光晕增强，粒子略微加速，提示当前输入焦点。",
  },
  thinking: {
    name: "Thinking",
    description: "动效最强档：粒子向移动中心聚集旋转并拖出弧形光尾，边缘流光与内部光晕加速，表达 AI 正在回忆。",
  },
  generating: {
    name: "Generating",
    description: "粒子整体向上流动、光尾收细，光效回到中档，让注意力落回正在生成的正文。",
  },
};

export function ComposerSection({ params }: { params: LabParams }) {
  const mode = useThemeMode();
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>(
    mode === "dark" ? "dark" : "light",
  );
  const [state, setState] = useState<ComposerState>("idle");
  const [value, setValue] = useState("");
  const timers = useRef<number[]>([]);

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  function selectState(next: ComposerState) {
    clearTimers();
    setState(next);
  }

  /** Demo：本地模拟发送 → Thinking → Generating → Idle。 */
  function submit() {
    if (state === "thinking" || state === "generating") {
      clearTimers();
      setState("idle");
      return;
    }
    if (!value.trim()) return;

    clearTimers();
    setState("thinking");
    timers.current = [
      window.setTimeout(() => setState("generating"), 1600),
      window.setTimeout(() => setState("idle"), 4400),
    ];
  }

  function handleFocusChange(focused: boolean) {
    setState((current) => {
      if (focused) return current === "idle" ? "focus" : current;
      return current === "focus" ? "idle" : current;
    });
  }

  const copy = STATE_COPY[state];

  return (
    <div data-theme={previewTheme}>
      <PreviewStage
        params={params}
        showParticles={false}
        showSpotlight={false}
        className="min-h-[520px]"
        contentClassName="space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">AI Composer</Badge>
            <Badge variant="outline">Demo · 本地状态模拟</Badge>
          </div>
          <ThemePreviewToggle value={previewTheme} onChange={setPreviewTheme} />
        </div>

        <div className="flex flex-col items-center gap-4 py-3 sm:py-6">
          <div className="w-full max-w-[640px]">
            <LiquidComposer
              key={previewTheme}
              state={state}
              value={value}
              onChange={setValue}
              onSubmit={submit}
              onStop={submit}
              onFocusChange={handleFocusChange}
              paused={!params.motionEnabled || params.reducedMotionPreview}
              placeholder="问点什么，例如：上周我在河畔咖啡见过谁？"
            />
          </div>
          <p className="max-w-[560px] text-center text-caption leading-6 text-[var(--color-muted-foreground)]">
            输入一句话，点击发送或按 Enter，观看 Thinking → Generating 的本地状态模拟。
            输入框外没有额外粒子或发光装饰。
          </p>
        </div>

        <div className="mx-auto w-full max-w-[640px] space-y-2.5">
          <SegmentedControl
            label="预览状态"
            value={state}
            options={STATE_OPTIONS}
            onChange={selectState}
          />
          <div className="flex items-start gap-2 rounded-xl border border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-card)_70%,transparent)] p-3">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-brand)]" />
            <p className="text-caption leading-6 text-[var(--color-muted-foreground)]">
              <span className="font-medium text-[var(--color-foreground)]">{copy.name}</span>
              <span className="mx-1 text-[var(--color-border)]">/</span>
              {copy.description}
            </p>
          </div>
        </div>
      </PreviewStage>
    </div>
  );
}
