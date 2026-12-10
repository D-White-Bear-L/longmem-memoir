import type { ReactNode } from "react";
import { AmbientGlow } from "@/components/effects/AmbientGlow";
import { ParticleBackground } from "@/components/effects/ParticleBackground";
import { Spotlight } from "@/components/effects/Spotlight";
import type { LabParams } from "@/lib/lab";
import { cn } from "@/lib/utils";

export interface PreviewStageProps {
  params: LabParams;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  showParticles?: boolean;
  showSpotlight?: boolean;
}

/**
 * DesignLab 的统一预览舞台：
 * 基础渐变 → 网格 → 环境光 → 粒子 → 内容 / 鼠标光斑。
 */
export function PreviewStage({
  params,
  children,
  className,
  contentClassName,
  showParticles = true,
  showSpotlight = true,
}: PreviewStageProps) {
  const motionOn = params.motionEnabled && !params.reducedMotionPreview;

  return (
    <div
      className={cn(
        "lab-stage relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] shadow-sm",
        !params.motionEnabled && "lab-motion-off",
        params.reducedMotionPreview && "lab-reduced-motion",
        className,
      )}
    >
      <div className="lab-stage-base" aria-hidden />
      <div className="lab-stage-grid" aria-hidden />

      <AmbientGlow
        enabled={params.glowEnabled}
        intensity={params.glowIntensity}
        blur={params.glowBlur}
        position={params.glowPosition}
      />

      {showParticles && (
        <ParticleBackground
          enabled={params.particleEnabled}
          count={params.particleCount}
          speed={params.particleSpeed}
          size={params.particleSize}
          opacity={params.particleOpacity}
          paused={!motionOn}
        />
      )}

      <Spotlight enabled={showSpotlight && motionOn}>
        <div className={cn("relative p-5 sm:p-7", contentClassName)}>{children}</div>
      </Spotlight>
    </div>
  );
}
