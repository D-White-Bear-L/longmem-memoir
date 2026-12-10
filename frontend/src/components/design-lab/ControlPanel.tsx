import type { ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import type { GlassTint, GlowPosition, LabParams } from "@/lib/lab";
import { Button } from "@/components/ui/Button";
import { Slider } from "@/components/ui/Slider";
import { Switch } from "@/components/ui/Switch";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/utils";

export interface ControlPanelProps {
  params: LabParams;
  onChange: <K extends keyof LabParams>(key: K, value: LabParams[K]) => void;
  onReset: () => void;
  className?: string;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="text-label font-semibold uppercase tracking-[0.14em] text-[var(--color-muted-foreground)]">
        {title}
      </h3>
      {children}
    </section>
  );
}

function SwitchRow({
  label,
  checked,
  onCheckedChange,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-caption text-[var(--color-muted-foreground)]">{label}</span>
      <Switch checked={checked} onCheckedChange={onCheckedChange} aria-label={label} />
    </div>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-caption text-[var(--color-muted-foreground)]">{label}</p>
      <div
        role="group"
        aria-label={label}
        className="grid gap-0.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] p-0.5"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={cn(
                "h-7 rounded-[6px] text-label font-medium transition-colors duration-[var(--transition-fast)]",
                active
                  ? "bg-[var(--color-raised)] text-[var(--color-foreground)] shadow-xs"
                  : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const GLOW_POSITIONS: { value: GlowPosition; label: string }[] = [
  { value: "top", label: "顶部" },
  { value: "top-right", label: "右上" },
  { value: "center", label: "居中" },
];

const GLASS_TINTS: { value: GlassTint; label: string }[] = [
  { value: "neutral", label: "中性" },
  { value: "brand", label: "品牌" },
  { value: "cool", label: "冷色" },
  { value: "warm", label: "暖色" },
];

export function ControlPanel({ params, onChange, onReset, className }: ControlPanelProps) {
  return (
    <aside
      className={cn(
        "rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-4 shadow-sm xl:sticky xl:top-6 xl:max-h-[calc(100dvh-3rem)] xl:overflow-y-auto",
        className,
      )}
      aria-label="效果参数"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold">效果参数</p>
          <p className="mt-0.5 text-label text-[var(--color-muted-foreground)]">
            实时作用于左侧预览
          </p>
        </div>
        <Button variant="ghost" size="sm" onClick={onReset} title="恢复默认参数">
          <RotateCcw size={13} />
          重置
        </Button>
      </div>

      <div className="space-y-5 pt-4">
        <Group title="Theme">
          <ThemeToggle className="w-full" />
          <p className="text-label leading-5 text-[var(--color-muted-foreground)]">
            复用全局主题状态；页面、组件与实验室预览同步切换。
          </p>
        </Group>

        <Group title="Particles">
          <SwitchRow
            label="启用粒子"
            checked={params.particleEnabled}
            onCheckedChange={(value) => onChange("particleEnabled", value)}
          />
          <Slider
            label="数量"
            value={params.particleCount}
            min={8}
            max={96}
            step={4}
            onChange={(value) => onChange("particleCount", value)}
            disabled={!params.particleEnabled}
          />
          <Slider
            label="速度"
            value={params.particleSpeed}
            min={0.05}
            max={1.5}
            step={0.05}
            formatValue={(value) => `×${value.toFixed(2)}`}
            onChange={(value) => onChange("particleSpeed", value)}
            disabled={!params.particleEnabled}
          />
          <Slider
            label="大小"
            value={params.particleSize}
            min={0.5}
            max={3}
            step={0.1}
            formatValue={(value) => `${value.toFixed(1)}px`}
            onChange={(value) => onChange("particleSize", value)}
            disabled={!params.particleEnabled}
          />
          <Slider
            label="透明度"
            value={params.particleOpacity}
            min={0.1}
            max={0.9}
            step={0.05}
            formatValue={(value) => `${Math.round(value * 100)}%`}
            onChange={(value) => onChange("particleOpacity", value)}
            disabled={!params.particleEnabled}
          />
        </Group>

        <Group title="Ambient Glow">
          <SwitchRow
            label="启用环境光"
            checked={params.glowEnabled}
            onCheckedChange={(value) => onChange("glowEnabled", value)}
          />
          <Slider
            label="强度"
            value={params.glowIntensity}
            min={0}
            max={60}
            step={1}
            unit="%"
            onChange={(value) => onChange("glowIntensity", value)}
            disabled={!params.glowEnabled}
          />
          <Slider
            label="模糊"
            value={params.glowBlur}
            min={0}
            max={120}
            step={4}
            unit="px"
            onChange={(value) => onChange("glowBlur", value)}
            disabled={!params.glowEnabled}
          />
          <Segmented
            label="位置"
            value={params.glowPosition}
            options={GLOW_POSITIONS}
            onChange={(value) => onChange("glowPosition", value)}
          />
        </Group>

        <Group title="Glass">
          <Slider
            label="背景透明度"
            value={params.glassOpacity}
            min={0.2}
            max={0.9}
            step={0.05}
            formatValue={(value) => `${Math.round(value * 100)}%`}
            onChange={(value) => onChange("glassOpacity", value)}
          />
          <Slider
            label="背景模糊"
            value={params.glassBlur}
            min={0}
            max={32}
            step={2}
            unit="px"
            onChange={(value) => onChange("glassBlur", value)}
          />
          <Slider
            label="边框透明度"
            value={params.glassBorderOpacity}
            min={0}
            max={0.9}
            step={0.05}
            formatValue={(value) => `${Math.round(value * 100)}%`}
            onChange={(value) => onChange("glassBorderOpacity", value)}
          />
          <Slider
            label="阴影强度"
            value={params.glassShadow}
            min={0}
            max={100}
            step={5}
            unit="%"
            onChange={(value) => onChange("glassShadow", value)}
          />
          <Segmented
            label="玻璃色调"
            value={params.glassTint}
            options={GLASS_TINTS}
            onChange={(value) => onChange("glassTint", value)}
          />
        </Group>

        <Group title="Motion">
          <SwitchRow
            label="启用动效"
            checked={params.motionEnabled}
            onCheckedChange={(value) => onChange("motionEnabled", value)}
          />
          <SwitchRow
            label="Reduced Motion 预览"
            checked={params.reducedMotionPreview}
            onCheckedChange={(value) => onChange("reducedMotionPreview", value)}
          />
          <p className="text-label leading-5 text-[var(--color-muted-foreground)]">
            系统开启 prefers-reduced-motion 时同样会自动降级。
          </p>
        </Group>
      </div>

      <p className="mt-5 border-t border-[var(--color-border)] pt-3 text-label text-[var(--color-muted-foreground)]">
        参数仅在本页生效，不会写入业务配置。
      </p>
    </aside>
  );
}
