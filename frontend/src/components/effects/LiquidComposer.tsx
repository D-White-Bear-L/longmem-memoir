import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUp, Mic, Paperclip, Plus, Sparkles, Square } from "lucide-react";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";

export type ComposerState = "idle" | "focus" | "thinking" | "generating";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  depth: number;
  phase: number;
  tint: number;
  /** true = 参与 Thinking / Generating 的核心聚集旋转；false = 始终留在全域慢速流动 */
  core: boolean;
}

interface MotionConfig {
  speed: number;
  alpha: number;
  orbit: number;
  size: number;
  /** 核心粒子组自转强度：`thinking` 调到「使劲想」的观感，其它状态回到 1 */
  spin: number;
}

const MOTION: Record<ComposerState, MotionConfig> = {
  // Idle 保持有存在感；Focus 在速度 / 亮度 / 尺寸上再明显提一档
  idle: { speed: 0.78, alpha: 0.58, orbit: 0, size: 1.04, spin: 1 },
  focus: { speed: 1.2, alpha: 0.74, orbit: 0, size: 1.12, spin: 1 },
  // Thinking 还没出文字，粒子可以更活跃；Generating 收敛一些，让用户把注意力放回正文
  thinking: { speed: 1.42, alpha: 0.82, orbit: 1, size: 1.15, spin: 3.0 },
  generating: { speed: 0.95, alpha: 0.6, orbit: 0.5, size: 1.05, spin: 1 },
};

/** 参与核心聚集旋转的粒子比例；其余粒子保持全域流动，避免输入框出现空白区域 */
const CORE_RATIO = 0.38;
/** 生成结束后核心粒子向外散开的主动力时长（ms） */
const BURST_MS = 440;
/**
 * 粒子光尾强度（0 = 不画，1 = 最亮）。
 * 拖尾是「AI 正在工作」的信号，只在思考 / 生成两档出现：
 * 思考态是视觉主角，光尾最完整；生成态正文优先，光尾收成细流。
 */
const TRAIL_LEVEL: Record<ComposerState, number> = {
  idle: 0,
  focus: 0,
  thinking: 1,
  generating: 0.5,
};

/** 边缘流光 / 内部光晕的播放速度倍率：只改速度，不重置动画进度 */
const RING_RATE: Record<ComposerState, number> = {
  idle: 1,
  focus: 1.375,
  thinking: 3.6,
  generating: 1.7,
};
const GLOW_RATE: Record<ComposerState, number> = {
  idle: 1,
  focus: 1.4,
  thinking: 3.2,
  generating: 1.65,
};

export interface LiquidComposerProps {
  state?: ComposerState;
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  onStop?: () => void;
  onFocusChange?: (focused: boolean) => void;
  placeholder?: string;
  /** 产品预览中的紧凑排版 */
  compact?: boolean;
  /** 外部动效开关（实验室 motionEnabled / reducedMotionPreview） */
  paused?: boolean;
  className?: string;
}

/**
 * AI Chat Composer —— Memoir 的视觉主角。
 * - 输入框内部 Canvas 液态粒子：分层深度、方向性流场、状态化运动
 * - 边缘 conic-gradient 动态流光
 * - 玻璃质感 + 环境光
 * - Idle / Focus / Thinking / Generating 四种状态
 * - 支持 Light / Dark，粒子颜色全部来自主题变量
 */
export function LiquidComposer({
  state = "idle",
  value,
  onChange,
  onSubmit,
  onStop,
  onFocusChange,
  placeholder = "问问 Memoir 关于你的记忆…",
  compact = false,
  paused = false,
  className,
}: LiquidComposerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const dimsRef = useRef({ w: 0, h: 0 });
  const clusterRef = useRef({ x: 0, y: 0 });
  const burstRef = useRef({ until: 0, x: 0, y: 0 });
  const stateRef = useRef<ComposerState>(state);
  const [focused, setFocused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(true);
  const [pageVisible, setPageVisible] = useState(
    () => typeof document === "undefined" || !document.hidden,
  );
  const [sizeTick, setSizeTick] = useState(0);

  const busy = state === "thinking" || state === "generating";
  const effectiveState: ComposerState = state === "idle" && focused ? "focus" : state;
  stateRef.current = effectiveState;
  const prevStateRef = useRef<ComposerState>(effectiveState);
  // 速度 / 亮度 / 尺寸的平滑值：状态切换时向目标缓动，而不是瞬间跳变
  const vizRef = useRef({
    speed: MOTION[effectiveState].speed,
    alpha: MOTION[effectiveState].alpha,
    size: MOTION[effectiveState].size,
    spin: MOTION[effectiveState].spin,
  });
  // 光尾强度的平滑值：状态切换时拖尾渐入渐出，避免一帧内凭空出现 / 消失
  const trailRef = useRef(TRAIL_LEVEL[effectiveState]);

  // 尺寸变化：设置 DPR、重建粒子
  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const build = (w: number, h: number) => {
      // 数量比上一版减少约 13%，靠核心 / 外围双层分工保证全域仍有粒子
      const density = compact ? 4800 : 3650;
      const mobileScale = w < 480 ? 0.7 : 1;
      const count = Math.round(
        Math.min(compact ? 35 : 68, Math.max(compact ? 16 : 26, (w * h) / density)) * mobileScale,
      );

      // 只有一部分粒子参与核心聚集旋转，其余始终留在全域慢速流动
      let coreCount = Math.round(count * CORE_RATIO);
      if (count >= 16) coreCount = Math.max(compact ? 5 : 8, coreCount);
      coreCount = Math.max(3, Math.min(coreCount, Math.floor(count * 0.45)));
      const coreSet = new Set<number>();
      while (coreSet.size < coreCount) coreSet.add(Math.floor(Math.random() * count));

      particlesRef.current = Array.from({ length: count }, (_, index) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r: 0.45 + Math.random() * 1.15,
        depth: 0.3 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        tint: Math.floor(Math.random() * 3),
        core: coreSet.has(index),
      }));

      // 核心团中心的兜底值：万一还没跑过 Thinking / Generating 就结束，也能从合理位置散开
      clusterRef.current = { x: w * 0.5, y: h * 0.56 };
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      dimsRef.current = { w: rect.width, h: rect.height };
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build(rect.width, rect.height);
      setSizeTick((tick) => tick + 1);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    return () => observer.disconnect();
  }, [compact]);

  // 离开视口时暂停绘制
  useEffect(() => {
    const host = hostRef.current;
    if (!host || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => setVisible(entries[0]?.isIntersecting ?? true),
      { rootMargin: "120px" },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  // Thinking / Generating → 空闲：核心粒子快速向外散开，外围粒子不受影响、始终保持运动
  useEffect(() => {
    const prev = prevStateRef.current;
    const wasBusy = prev === "thinking" || prev === "generating";
    const isBusyNow = effectiveState === "thinking" || effectiveState === "generating";
    if (wasBusy && !isBusyNow) {
      burstRef.current = {
        until: performance.now() + BURST_MS,
        x: clusterRef.current.x,
        y: clusterRef.current.y,
      };
    }
    prevStateRef.current = effectiveState;
  }, [effectiveState]);

  // 边缘流光 / 内部光晕：状态切换只改播放速度，不重置进度，避免环形光“闪一下重新转”
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const applyRate = () => {
      for (const anim of host.getAnimations({ subtree: true })) {
        const name = (anim as CSSAnimation).animationName;
        if (name === "lc-border-spin") anim.playbackRate = RING_RATE[effectiveState];
        else if (name === "lc-glow-drift") anim.playbackRate = GLOW_RATE[effectiveState];
      }
    };

    applyRate();
    // 挂载后的首帧动画实例可能还没就绪，补一次
    const raf = requestAnimationFrame(applyRate);
    return () => cancelAnimationFrame(raf);
  }, [effectiveState]);

  // 绘制循环：状态切换时重启，参数使用 theme token
  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const hostStyle = getComputedStyle(host);
    const colorA = hostStyle.getPropertyValue("--color-brand").trim() || "#5a5ce0";
    const colorB = hostStyle.getPropertyValue("--color-brand-2").trim() || "#2bb8d9";
    const isDark = hostStyle.getPropertyValue("color-scheme").includes("dark");
    // Light 主题没有 additive 叠加，用更深的高光色、更高的不透明度和略大的半径保证粒子清晰可见
    const highlight = isDark ? "rgb(255 255 255)" : colorA;
    const themeAlpha = isDark ? 1 : 0.94;
    const themeRadius = isDark ? 1 : 1.14;
    const glowScale = isDark ? 0.14 : 0.22;
    // Light 是 source-over，没有 additive 叠加，光尾要更实一些才看得出来；深色下 additive 本身就会提亮
    const trailScale = isDark ? 1 : 1.3;

    ctx.globalCompositeOperation = isDark ? "lighter" : "source-over";

    const active =
      !paused && !reducedMotion && visible && pageVisible && particlesRef.current.length > 0;
    let raf = 0;
    let last = performance.now();

    const render = (now: number, advance: boolean) => {
      const { w, h } = dimsRef.current;
      if (w <= 0 || h <= 0) return;
      ctx.clearRect(0, 0, w, h);

      const cfg = MOTION[stateRef.current];
      // Generating 的「整体上流」是文字倾泻的隐喻，只有生成态需要；
      // 拖尾（光尾）则是速度的自然结果，Thinking / Generating 都要有，由 trailLevel 决定强弱
      const isStream = stateRef.current === "generating";
      const t = now / 1000;
      const dt = advance ? Math.min(2.2, Math.max(0.25, (now - last) / 16.67)) : 0;
      last = now;

      // 参数缓动：思考 → 生成 / 生成 → 空闲时，亮度与速度平滑收敛，避免光效“突然死掉”
      const viz = vizRef.current;
      if (advance) {
        const ease = 1 - Math.pow(0.945, dt);
        viz.speed += (cfg.speed - viz.speed) * ease;
        viz.alpha += (cfg.alpha - viz.alpha) * ease;
        viz.size += (cfg.size - viz.size) * ease;
        viz.spin += (cfg.spin - viz.spin) * ease;
        // 拖尾收敛比亮度略慢一点：进入思考态时“慢慢拖出来”，退出时可以更快收掉
        const trailEase = 1 - Math.pow(0.91, dt);
        trailRef.current += (TRAIL_LEVEL[stateRef.current] - trailRef.current) * trailEase;
      }
      const trailLevel = trailRef.current;
      // compact 框只有一半高度，自转按比例收一档，否则转速在 100px 里会显得「乱」而不是「用力」
      const spin = viz.spin * (compact ? 0.78 : 1);

      const particles = particlesRef.current;

      // 核心团中心：只服务一部分粒子，另一批外围粒子继续在全域流动
      const hasOrbit = cfg.orbit > 0;
      let cx = 0;
      let cy = 0;
      if (hasOrbit) {
        cx = w * 0.5 + Math.sin(t * 0.32) * w * 0.14;
        cy = h * 0.56 + Math.cos(t * 0.26) * h * 0.12;
        clusterRef.current = { x: cx, y: cy };
      }
      const swirlReach = Math.min(w, h) * 1.1;
      // 生成结束后的散开：主动力约 440ms，之后速度自然衰减并融入全域流动
      const burst = burstRef.current;
      const burstK = advance && burst.until > now ? (burst.until - now) / BURST_MS : 0;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (advance) {
          // 基础流场：方向随时间缓慢变化，形成液体般的整体漂移
          const flow = Math.sin(p.x * 0.006 + t * 0.24 + p.phase) + Math.cos(p.y * 0.009 - t * 0.17);
          p.vx += Math.cos(flow * 1.6) * 0.011;
          p.vy += Math.sin(flow * 1.25) * 0.011;

          // 生成结束后，核心粒子向外快速扩散
          if (burstK > 0 && p.core) {
            const dx = p.x - burst.x;
            const dy = p.y - burst.y;
            const dist = Math.hypot(dx, dy) || 1;
            const push = 1.6 * burstK * burstK;
            p.vx += (dx / dist) * push;
            p.vy += (dy / dist) * push;
          }

          // Thinking / Generating：核心粒子聚集旋转；
          // 外围粒子只在核心团附近被轻微带弯，保持流动联系但不被吸进去
          if (hasOrbit) {
            const dx = p.x - cx;
            const dy = p.y - cy;
            const dist = Math.hypot(dx, dy) || 1;

            if (p.core) {
              // spin = 1 为基准转速；Thinking 拉到 3.0：切向力、径向拉力、轨道脉动一起加强，
              // 同时把轨道半径收紧一点，观感从「慢慢飘」变成「很使劲地在转」
              const spinGain = spin - 1;
              const targetR = (Math.min(w, h) * (0.16 + p.depth * 0.22)) / (1 + 0.16 * spinGain);
              const orbitR =
                targetR + Math.sin(t * 0.8 * (0.6 + 0.4 * spin) + p.phase) * 9;
              // 轨道外的粒子拉力更强（软弹簧）：切向提速后半径会外扩，没有这一项核心团就被甩散了
              const stiffness =
                0.34 * (1 + 0.55 * spinGain) * (dist > orbitR ? 1.7 : 1);
              const pull = ((orbitR - dist) / Math.max(60, orbitR)) * stiffness;
              // 近似角动量守恒：越靠外的粒子切向速度越低，转速集中在核心团内部
              const tangential =
                0.075 * p.depth * spin * Math.min(1, orbitR / Math.max(1, dist));
              p.vx += (dx / dist) * pull - (dy / dist) * tangential;
              p.vy += (dy / dist) * pull + (dx / dist) * tangential;
            } else if (dist < swirlReach) {
              const weight = 1 - dist / swirlReach;
              const swirl = 0.05 * cfg.orbit * weight * (0.6 + 0.4 * spin);
              p.vx += (-dy / dist) * swirl + (dx / dist) * swirl * 0.3;
              p.vy += (dx / dist) * swirl + (dy / dist) * swirl * 0.3;
            }
          }

          // Generating：整体向上流动，带轻微横向摆动（文字倾泻的方向感；光尾见下方绘制段）
          if (isStream) {
            p.vy -= 0.028 + p.depth * 0.018;
            p.vx += Math.sin(t * 1.1 + p.phase) * 0.014;
          }

          p.vx *= 0.955;
          p.vy *= 0.955;

          const drift = viz.speed * (0.45 + p.depth * 0.8) * dt;
          p.x += p.vx * drift;
          p.y += p.vy * drift;

          if (isStream && p.y < -10) {
            p.y = h + 8;
            p.x = Math.random() * w;
            p.vx = (Math.random() - 0.5) * 0.45;
            p.vy = -0.2 - Math.random() * 0.4;
          } else if (p.x < -10) {
            p.x = w + 10;
          } else if (p.x > w + 10) {
            p.x = -10;
          }
          if (p.y < -10 && !isStream) {
            p.y = h + 10;
          } else if (p.y > h + 10 && !isStream) {
            p.y = -10;
          }
        }

        const twinkle = 0.68 + 0.32 * Math.sin(t * 1.15 + p.phase);
        const alpha = Math.min(1, viz.alpha * themeAlpha * (0.35 + p.depth * 0.65) * twinkle);
        // 核心粒子团带轻微的大小起伏，让聚集更有机；thinking 时脉动更快更明显（心跳感）
        const corePulse =
          p.core && hasOrbit
            ? 1 +
              Math.sin(t * 2.1 * (0.6 + 0.4 * spin) + p.phase * 1.4) *
                (0.15 + 0.06 * (spin - 1))
            : 1;
        const radius = Math.max(
          0.25,
          p.r * viz.size * (compact ? 0.85 : 1) * corePulse * themeRadius,
        );
        ctx.fillStyle = p.tint === 0 ? colorA : p.tint === 1 ? colorB : highlight;

        // 光尾：短尾水滴形，是「快速移动的粒子」而不是一条会摆动的鱼尾。
        // 长度上限必须压住——速度再快也只给一小截尾迹，否则快速旋转时整条尾巴跟着摆，看着像在游泳。
        if (trailLevel > 0.02 && advance) {
          const speedRaw = Math.hypot(p.vx, p.vy);
          const speed = speedRaw * viz.speed;
          if (speedRaw > 0.0001 && speed > 0.04) {
            const dirX = p.vx / speedRaw;
            const dirY = p.vy / speedRaw;
            const normX = -dirY;
            const normY = dirX;
            const flowLen =
              (3 + Math.min(3 + 3 * trailLevel, speed * 2.6) + p.depth * 2.5) *
              (0.8 + 0.3 * trailLevel) *
              // compact（问答卡片里的小输入框）高度只有一半，光尾按比例收短，避免糊成一片
              (compact ? 0.8 : 1);
            const len = flowLen * (0.9 + 0.1 * Math.sin(t * 2.3 + p.phase * 2));
            // 弯曲度收小：长尾 + 大弯 = 鱼摆尾，短尾只需一点点弧度
            const bend = Math.sin(t * 1.6 + p.phase) * Math.min(1.6, len * 0.12);
            const tailX = p.x - dirX * len;
            const tailY = p.y - dirY * len;
            const midX = (tailX + p.x) * 0.5 + normX * bend;
            const midY = (tailY + p.y) * 0.5 + normY * bend;
            const headW = Math.max(0.6, radius * 1.3);

            ctx.globalAlpha = Math.min(1, alpha * (0.06 + 0.54 * trailLevel) * trailScale);
            ctx.beginPath();
            ctx.moveTo(tailX, tailY);
            ctx.quadraticCurveTo(
              midX + normX * headW * 0.6 + dirX * len * 0.08,
              midY + normY * headW * 0.6 + dirY * len * 0.08,
              p.x + normX * headW,
              p.y + normY * headW,
            );
            ctx.quadraticCurveTo(
              p.x + dirX * headW * 0.9,
              p.y + dirY * headW * 0.9,
              p.x - normX * headW,
              p.y - normY * headW,
            );
            ctx.quadraticCurveTo(
              midX - normX * headW * 0.6 + dirX * len * 0.08,
              midY - normY * headW * 0.6 + dirY * len * 0.08,
              tailX,
              tailY,
            );
            ctx.closePath();
            ctx.fill();
          }
        }

        // 柔和光晕
        ctx.globalAlpha = alpha * glowScale;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius * 2.6, 0, Math.PI * 2);
        ctx.fill();

        // 粒子核心
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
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
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };
  }, [compact, paused, reducedMotion, visible, pageVisible, effectiveState, sizeTick]);

  return (
    <div
      ref={hostRef}
      data-state={effectiveState}
      className={cn("liquid-composer", compact && "liquid-composer-compact", className)}
    >
      <div className="liquid-composer-glow" aria-hidden />
      <canvas ref={canvasRef} className="liquid-composer-canvas" aria-hidden />
      <div className="liquid-composer-content px-4 pb-3 pt-4 sm:px-5">
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => {
            setFocused(true);
            onFocusChange?.(true);
          }}
          onBlur={() => {
            setFocused(false);
            onFocusChange?.(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onSubmit?.();
            }
          }}
          rows={compact ? 1 : 2}
          placeholder={placeholder}
          aria-label="AI 对话输入框"
          className="w-full resize-none bg-transparent text-body leading-6 text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted-foreground)]"
        />

        <div className={cn("flex items-center gap-1.5", compact ? "mt-2" : "mt-3")}>
          {!compact && (
            <>
              <ToolButton label="添加内容">
                <Plus size={14} strokeWidth={1.9} />
              </ToolButton>
              <ToolButton label="添加附件">
                <Paperclip size={13} strokeWidth={1.9} />
              </ToolButton>
            </>
          )}

          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[color-mix(in_srgb,var(--color-card)_52%,transparent)] px-2 py-1 text-label text-[var(--color-muted-foreground)]">
            <Sparkles size={10} className="text-[var(--color-brand)]" />
            Memoir Core
          </span>

          {busy && (
            <span className="ml-1 hidden items-center gap-1.5 text-label text-[var(--color-muted-foreground)] sm:inline-flex">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--color-brand)] opacity-50" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--color-brand)]" />
              </span>
              {state === "thinking" ? "正在回忆相关片段…" : "正在生成回答…"}
            </span>
          )}

          <div className="ml-auto flex items-center gap-1.5">
            {!compact && !busy && (
              <span className="hidden text-label text-[var(--color-muted-foreground)] sm:inline">
                Enter 发送
              </span>
            )}
            {!compact && (
              <ToolButton label="语音输入">
                <Mic size={13} strokeWidth={1.9} />
              </ToolButton>
            )}
            <button
              type="button"
              aria-label={busy ? "停止生成（Demo）" : "发送（Demo）"}
              onClick={busy ? onStop : onSubmit}
              disabled={!busy && !value.trim()}
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-[var(--transition-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-card)]",
                busy
                  ? "border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-foreground)] hover:bg-[var(--color-muted)]"
                  : "brand-gradient text-[var(--color-brand-foreground)] shadow-sm hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40",
              )}
            >
              {busy ? (
                <Square size={11} fill="currentColor" strokeWidth={2} />
              ) : (
                <ArrowUp size={15} strokeWidth={2.2} />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ToolButton({ label, children }: { label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--color-muted-foreground)] transition-colors duration-[var(--transition-fast)] hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)]"
    >
      {children}
    </button>
  );
}
