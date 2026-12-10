import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Maximize2, Pause, Play, Volume2, VolumeX, Eye, EyeOff } from "lucide-react";
import type { Timeline } from "@/api/types";
import { videoUrl } from "@/api/jobs";
import { findFrameIndex, formatClock, speechAt } from "@/lib/analyze";
import { labelZh } from "@/lib/labels";
import { cn } from "@/lib/utils";

export interface VideoStageHandle {
  seek: (seconds: number) => void;
}

interface VideoStageProps {
  timeline: Timeline;
  mediaBase?: string;
  onTimeChange?: (seconds: number) => void;
  className?: string;
}

/**
 * 视频舞台：按真实宽高比自适应（横屏 / 竖屏 / 方屏都成立），
 * 叠加真实检测框、人物框与当前语音字幕；不伪造后端没有的数据。
 */
export const VideoStage = forwardRef<VideoStageHandle, VideoStageProps>(function VideoStage(
  { timeline, mediaBase, onTimeChange, className },
  ref,
) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reportTime = useRef(onTimeChange);
  reportTime.current = onTimeChange;
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(
    timeline.meta.duration_sec || timeline.visual.frames.at(-1)?.time_sec || 0,
  );
  const [loadError, setLoadError] = useState(false);
  const [showBoxes, setShowBoxes] = useState(true);
  const [videoSize, setVideoSize] = useState({ w: 0, h: 0 });

  const aspectW = timeline.visual.width || videoSize.w || 16;
  const aspectH = timeline.visual.height || videoSize.h || 9;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    const cssW = canvas.clientWidth;
    const cssH = canvas.clientHeight;
    if (!cssW || !cssH) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    if (!showBoxes) return;

    const frames = timeline.visual.frames;
    const index = findFrameIndex(frames, video.currentTime);
    const frame = index >= 0 ? frames[index] : null;
    if (!frame) return;

    const sx = cssW / (timeline.visual.width || videoSize.w || cssW);
    const sy = cssH / (timeline.visual.height || videoSize.h || cssH);
    const hostStyle = getComputedStyle(canvas);
    const brand = hostStyle.getPropertyValue("--color-brand").trim() || "#5a5ce0";
    const brand2 = hostStyle.getPropertyValue("--color-brand-2").trim() || "#2bb8d9";
    const danger = hostStyle.getPropertyValue("--color-destructive").trim() || "#d93a4d";

    ctx.font = "10px system-ui, 'Microsoft YaHei', sans-serif";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";

    const drawLabel = (x: number, y: number, text: string, color: string) => {
      const width = ctx.measureText(text).width + 10;
      const top = Math.max(0, y - 18);
      ctx.globalAlpha = 0.82;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x, top, width, 17, 4);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(text, x + 5, top + 9);
    };

    // 物体检测框：框可以多，但标签只给置信度最高的几个，避免糊满画面
    const objectList = [...(frame.objects ?? [])].sort(
      (a, b) => b.confidence - a.confidence,
    );
    objectList.forEach((object, index) => {
      if (!object.bbox || object.bbox.length < 4) return;
      const [x1, y1, x2, y2] = object.bbox;
      const x = x1 * sx;
      const y = y1 * sy;
      const w = Math.max(1, (x2 - x1) * sx);
      const h = Math.max(1, (y2 - y1) * sy);
      ctx.globalAlpha = index < 8 ? 0.9 : 0.5;
      ctx.strokeStyle = brand;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, w, h);
      ctx.globalAlpha = 1;
      if (index < 8) {
        drawLabel(x, y, `${labelZh(object.label)} ${object.confidence.toFixed(2)}`, brand);
      }
    });

    // 人物框：已识别用品牌辅助色，未知用警示色
    for (const face of frame.faces ?? []) {
      if (!face.bbox || face.bbox.length < 4) continue;
      const [x1, y1, x2, y2] = face.bbox;
      const x = x1 * sx;
      const y = y1 * sy;
      const w = Math.max(1, (x2 - x1) * sx);
      const h = Math.max(1, (y2 - y1) * sy);
      const color = face.known ? brand2 : danger;
      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.8;
      ctx.strokeRect(x, y, w, h);
      ctx.globalAlpha = 1;
      drawLabel(x, y, face.known && face.name ? String(face.name) : "未知人物", color);
    }
  }, [timeline, videoSize, showBoxes]);

  // 切换检测框时立即重绘（暂停状态下也会生效）
  useEffect(() => {
    draw();
  }, [draw]);

  // 元数据 / 视频切换
  useEffect(() => {
    const video = videoRef.current;
    setLoadError(false);
    setPlaying(false);
    setCurrentTime(0);
    reportTime.current?.(0);
    setDuration(timeline.meta.duration_sec || timeline.visual.frames.at(-1)?.time_sec || 0);
    if (video) {
      video.currentTime = 0;
      video.load();
    }
  }, [timeline, mediaBase]);

  // 播放时逐帧绘制检测框
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const loop = () => {
      draw();
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, [playing, draw]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const sync = () => {
      setCurrentTime(video.currentTime);
      reportTime.current?.(video.currentTime);
    };
    const onLoaded = () => {
      if (Number.isFinite(video.duration) && video.duration > 0) setDuration(video.duration);
      if (video.videoWidth && video.videoHeight) {
        setVideoSize({ w: video.videoWidth, h: video.videoHeight });
      }
      setLoadError(false);
      draw();
    };
    const onSeeked = () => {
      sync();
      draw();
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => setPlaying(false);
    video.addEventListener("timeupdate", sync);
    video.addEventListener("seeked", onSeeked);
    video.addEventListener("loadedmetadata", onLoaded);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    video.addEventListener("ended", onEnded);
    return () => {
      video.removeEventListener("timeupdate", sync);
      video.removeEventListener("seeked", onSeeked);
      video.removeEventListener("loadedmetadata", onLoaded);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("ended", onEnded);
    };
  }, [draw]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => draw());
    observer.observe(stage);
    return () => observer.disconnect();
  }, [draw]);

  useImperativeHandle(
    ref,
    () => ({
      seek(seconds: number) {
        const video = videoRef.current;
        if (!video) return;
        const max = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : duration;
        video.currentTime = Math.max(0, Math.min(seconds, max || seconds));
        setCurrentTime(video.currentTime);
        reportTime.current?.(video.currentTime);
        draw();
      },
    }),
    [duration, draw],
  );

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => setLoadError(true));
    else video.pause();
  };

  const activeSpeech = speechAt(timeline.speech, currentTime);

  return (
    <div className={cn("space-y-3", className)}>
      <div
        className="mx-auto w-full"
        style={{ maxWidth: `calc(min(56vh, 560px) * ${aspectW} / ${aspectH})` }}
      >
        <div
          ref={stageRef}
          className="relative mx-auto w-full overflow-hidden rounded-xl border border-[var(--color-border)] bg-black"
          style={{ aspectRatio: `${aspectW} / ${aspectH}` }}
        >
          <video
            ref={videoRef}
            src={videoUrl(mediaBase)}
            className="h-full w-full object-fill"
            playsInline
            preload="metadata"
            muted={muted}
            onClick={togglePlay}
            onError={() => setLoadError(true)}
          />
          <canvas
            ref={canvasRef}
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden
          />
          <span className="pointer-events-none absolute left-3 top-3 rounded-md bg-black/60 px-2 py-0.5 text-label font-medium tabular-nums text-white">
            {formatClock(currentTime)}
          </span>

          {loadError && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-1 bg-black/70 px-6 text-center text-white">
              <p className="text-sm font-medium">视频加载失败</p>
              <p className="text-caption text-white/70">源文件可能已被删除，或分析服务未启动。</p>
            </div>
          )}

          {activeSpeech && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-5 pb-4 pt-10">
              <p className="mx-auto max-w-[92%] text-center text-sm font-medium leading-6 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)] sm:text-base">
                {activeSpeech.text}
              </p>
              {activeSpeech.speaker_id && (
                <p className="mt-1 text-center text-label text-white/65">
                  {activeSpeech.speaker_id}
                </p>
              )}
            </div>
          )}

          {!playing && !loadError && (
            <button
              type="button"
              onClick={togglePlay}
              aria-label="播放"
              className="absolute left-1/2 top-1/2 z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-transform hover:scale-105"
            >
              <Play size={22} fill="currentColor" className="ml-0.5" />
            </button>
          )}
        </div>
      </div>

      {/* 控制条 */}
      <div className="flex items-center gap-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-2">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? "暂停" : "播放"}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-soft)] text-[var(--color-brand)] transition-colors hover:bg-[var(--color-muted)]"
        >
          {playing ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" className="ml-0.5" />}
        </button>
        <span className="shrink-0 text-label tabular-nums text-[var(--color-muted-foreground)]">
          {formatClock(currentTime)}
        </span>
        <input
          type="range"
          min={0}
          max={Math.max(0.1, duration)}
          step={0.05}
          value={Math.min(currentTime, duration || 0)}
          onChange={(event) => {
            const video = videoRef.current;
            if (!video) return;
            video.currentTime = Number(event.target.value);
            setCurrentTime(video.currentTime);
            reportTime.current?.(video.currentTime);
            draw();
          }}
          aria-label="播放进度"
          className="h-1.5 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-[var(--color-border)] accent-[var(--color-brand)]"
        />
        <span className="shrink-0 text-label tabular-nums text-[var(--color-muted-foreground)]">
          {formatClock(duration)}
        </span>
        <button
          type="button"
          onClick={() => setShowBoxes((value) => !value)}
          aria-label={showBoxes ? "隐藏检测框" : "显示检测框"}
          title={showBoxes ? "隐藏检测框" : "显示检测框"}
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-[var(--color-muted)]",
            showBoxes
              ? "text-[var(--color-brand)]"
              : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]",
          )}
        >
          {showBoxes ? <Eye size={15} /> : <EyeOff size={15} />}
        </button>
        <button
          type="button"
          onClick={() => setMuted((value) => !value)}
          aria-label={muted ? "打开声音" : "静音"}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)]"
        >
          {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>
        <button
          type="button"
          onClick={() => {
            const stage = stageRef.current;
            if (!stage) return;
            if (document.fullscreenElement) void document.exitFullscreen();
            else void stage.requestFullscreen().catch(() => undefined);
          }}
          aria-label="全屏"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)]"
        >
          <Maximize2 size={15} />
        </button>
      </div>
    </div>
  );
});
