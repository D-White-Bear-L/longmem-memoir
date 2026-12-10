import { useCallback, useEffect, useRef, useState } from "react";
import { clamp } from "@/lib/lab";
import { useThemeMode } from "@/lib/theme";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
  phase: number;
}

export interface ParticleBackgroundProps {
  enabled?: boolean;
  /** 桌面端粒子数量；移动端自动按比例减少 */
  count?: number;
  /** 运动速度倍率 */
  speed?: number;
  /** 粒子半径倍率 */
  size?: number;
  /** 0 - 1 */
  opacity?: number;
  /** 动效关闭时暂停（仍保留静态粒子） */
  paused?: boolean;
  className?: string;
}

/**
 * Canvas 粒子背景层。
 * - 只作为背景，pointer-events: none
 * - 参数通过 ref 读取，拖动滑块不会重建 RAF
 * - 页面不可见 / 离开视口 / reduced-motion 时停止绘制
 * - 卸载时清理 RAF、ResizeObserver、IntersectionObserver、visibilitychange
 */
export function ParticleBackground({
  enabled = true,
  count = 36,
  speed = 0.35,
  size = 1.6,
  opacity = 0.5,
  paused = false,
  className,
}: ParticleBackgroundProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const sizeRef = useRef({ w: 0, h: 0 });
  const countRef = useRef(count);
  const paramsRef = useRef({ enabled, paused, speed, size, opacity });

  const themeMode = useThemeMode();
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(true);
  const [sizeTick, setSizeTick] = useState(0);
  const [pageVisible, setPageVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );

  countRef.current = count;
  paramsRef.current = { enabled, paused, speed, size, opacity };

  const rebuild = useCallback((nextCount: number) => {
    const { w, h } = sizeRef.current;
    if (w <= 0 || h <= 0) {
      particlesRef.current = [];
      return;
    }
    const mobileScale = w < 640 ? 0.45 : 1;
    const effective = Math.min(160, Math.max(0, Math.round(nextCount * mobileScale)));
    particlesRef.current = Array.from({ length: effective }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.7,
      vy: (Math.random() - 0.5) * 0.7,
      r: 0.6 + Math.random() * 1.4,
      a: 0.35 + Math.random() * 0.65,
      phase: Math.random() * Math.PI * 2,
    }));
  }, []);

  // 尺寸变化：保持 DPR 清晰度，重建粒子
  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      sizeRef.current = { w: rect.width, h: rect.height };
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuild(countRef.current);
      setSizeTick((tick) => tick + 1);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    return () => observer.disconnect();
  }, [rebuild]);

  // 数量变化：重建粒子（不重启 RAF）
  useEffect(() => {
    rebuild(count);
  }, [count, rebuild]);

  // 可见性：离开视口或标签页隐藏时停止绘制
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    if (typeof IntersectionObserver !== "undefined") {
      const observer = new IntersectionObserver(
        (entries) => setVisible(entries[0]?.isIntersecting ?? true),
        { rootMargin: "80px" },
      );
      observer.observe(host);
      return () => observer.disconnect();
    }
    return;
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  // 绘制：参数从 ref 读取；inactive 时只画一帧静态粒子
  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rootStyle = getComputedStyle(host);
    const colorPrimary = rootStyle.getPropertyValue("--color-brand").trim() || "#5a5ce0";
    const colorSecondary =
      rootStyle.getPropertyValue("--color-brand-2").trim() || "#2bb8d9";

    const active =
      enabled && !paused && visible && pageVisible && !reducedMotion && particlesRef.current.length > 0;
    let raf = 0;
    let last = performance.now();

    const render = (now: number, advance: boolean) => {
      const { w, h } = sizeRef.current;
      ctx.clearRect(0, 0, w, h);

      const params = paramsRef.current;
      if (!params.enabled) return;

      const dt = advance ? Math.min(2.5, Math.max(0.2, (now - last) / 16.67)) : 0;
      last = now;

      const particles = particlesRef.current;
      for (let i = 0; i < particles.length; i += 1) {
        const particle = particles[i];
        if (advance) {
          particle.x += particle.vx * params.speed * dt;
          particle.y += particle.vy * params.speed * dt;
          if (particle.x < -8) particle.x = w + 8;
          else if (particle.x > w + 8) particle.x = -8;
          if (particle.y < -8) particle.y = h + 8;
          else if (particle.y > h + 8) particle.y = -8;
        }

        const twinkle = 0.62 + 0.38 * Math.sin(now * 0.0009 + particle.phase);
        const radius = Math.max(0.2, particle.r * params.size);
        ctx.globalAlpha = clamp(params.opacity * particle.a * twinkle, 0, 1);
        ctx.fillStyle = i % 5 === 0 ? colorSecondary : colorPrimary;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (advance) {
        raf = requestAnimationFrame((time) => render(time, true));
      }
    };

    render(performance.now(), active);

    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
    // size / opacity 变化时即使动效暂停也重绘一帧静态粒子
  }, [enabled, paused, visible, pageVisible, reducedMotion, themeMode, count, size, opacity, sizeTick]);

  return (
    <div
      ref={hostRef}
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      aria-hidden
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
