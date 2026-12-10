import { useState } from "react";
import {
  CircleDot,
  Layers,
  LayoutGrid,
  MessageSquareText,
  Monitor,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ControlPanel } from "@/components/design-lab/ControlPanel";
import { ComposerSection } from "@/components/design-lab/sections/ComposerSection";
import { AtmosphereSection } from "@/components/design-lab/sections/AtmosphereSection";
import { GlassSection } from "@/components/design-lab/sections/GlassSection";
import { ParticlesSection } from "@/components/design-lab/sections/ParticlesSection";
import { CardsSection } from "@/components/design-lab/sections/CardsSection";
import { MotionSection } from "@/components/design-lab/sections/MotionSection";
import { ProductPreviewSection } from "@/components/design-lab/sections/ProductPreviewSection";
import { DEFAULT_LAB_PARAMS, type LabParams } from "@/lib/lab";
import { cn } from "@/lib/utils";

const sections = [
  {
    id: "composer",
    index: "01",
    label: "AI Composer",
    description: "液态光粒子输入框，以及 Idle / Focus / Thinking / Generating 四态。",
    icon: MessageSquareText,
  },
  {
    id: "atmosphere",
    index: "02",
    label: "Theme & Atmosphere",
    description: "主题、背景层次、环境光与卡片表面的关系。",
    icon: Sparkles,
  },
  {
    id: "glass",
    index: "03",
    label: "Glass Materials",
    description: "五种玻璃材质，以及透明度、模糊、边框、阴影与色调。",
    icon: Layers,
  },
  {
    id: "particles",
    index: "04",
    label: "Particles & Lighting",
    description: "Canvas 粒子、环境光、鼠标光斑与渐变光效（实验室参考）。",
    icon: CircleDot,
  },
  {
    id: "cards",
    index: "05",
    label: "Cards & Surfaces",
    description: "六种卡片表面，使用真实内容检查层级与视觉关系。",
    icon: LayoutGrid,
  },
  {
    id: "motion",
    index: "06",
    label: "Motion & Interaction",
    description: "Hover、Dialog、Tabs、Loading、Skeleton 与渐变动效。",
    icon: Play,
  },
  {
    id: "product",
    index: "07",
    label: "Real Product Preview",
    description: "把克制的界面与 AI 输入框组合成完整的 Memoir 界面。",
    icon: Monitor,
  },
] as const;

type SectionId = (typeof sections)[number]["id"];

function renderSection(id: SectionId, params: LabParams) {
  switch (id) {
    case "composer":
      return <ComposerSection params={params} />;
    case "atmosphere":
      return <AtmosphereSection params={params} />;
    case "glass":
      return <GlassSection params={params} />;
    case "particles":
      return <ParticlesSection params={params} />;
    case "cards":
      return <CardsSection params={params} />;
    case "motion":
      return <MotionSection params={params} />;
    case "product":
      return <ProductPreviewSection params={params} />;
    default:
      return null;
  }
}

export default function DesignLabPage() {
  const [active, setActive] = useState<SectionId>("composer");
  const [params, setParams] = useState<LabParams>({ ...DEFAULT_LAB_PARAMS });

  function updateParam<K extends keyof LabParams>(key: K, value: LabParams[K]) {
    setParams((current) => ({ ...current, [key]: value }));
  }

  function reset() {
    setParams({ ...DEFAULT_LAB_PARAMS });
  }

  const activeSection = sections.find((section) => section.id === active) ?? sections[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="DesignLab"
        description="Memoir 视觉实验室：以 AI 输入框的液态光效为核心，其他界面保持克制与极简。"
        actions={
          <>
            <Badge variant="secondary">Visual Playground</Badge>
            <Button variant="outline" size="sm" onClick={reset} title="恢复默认参数">
              <RotateCcw size={13} />
              重置
            </Button>
          </>
        }
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          {/* 实验导航 */}
          <div
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label="实验区域"
          >
            {sections.map(({ id, index, label, icon: Icon }) => {
              const isActive = id === active;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActive(id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-caption font-medium transition-colors duration-[var(--transition-fast)]",
                    isActive
                      ? "border-[var(--color-brand-border)] bg-[var(--color-brand-soft)] text-[var(--color-foreground)]"
                      : "border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]",
                  )}
                >
                  <span
                    className={cn(
                      "text-label tabular-nums",
                      isActive ? "text-[var(--color-brand)]" : "opacity-60",
                    )}
                  >
                    {index}
                  </span>
                  <Icon size={13} strokeWidth={1.8} />
                  {label}
                </button>
              );
            })}
          </div>

          {/* 当前实验标题 */}
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-title font-semibold tracking-[var(--tracking-tight)]">
                {activeSection.label}
              </h2>
              <p className="mt-0.5 text-caption text-[var(--color-muted-foreground)]">
                {activeSection.description}
              </p>
            </div>
            <span className="text-label tabular-nums text-[var(--color-muted-foreground)]">
              {activeSection.index} / 07
            </span>
          </div>

          {renderSection(active, params)}
        </div>

        <ControlPanel params={params} onChange={updateParam} onReset={reset} />
      </div>
    </div>
  );
}
