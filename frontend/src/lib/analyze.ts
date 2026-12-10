import type { SpeechSegment, Timeline, VisualFrame } from "@/api/types";
import { classifyScene, labelZh } from "./labels";

/** 秒 -> mm:ss（分析页统一用它，避免把小时显示成 60+ 分钟） */
export function formatClock(seconds: number | null | undefined): string {
  if (seconds == null || !Number.isFinite(seconds) || seconds < 0) return "—";
  const total = Math.floor(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatBytes(bytes: number | null | undefined): string {
  if (bytes == null || !Number.isFinite(bytes) || bytes <= 0) return "—";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

export interface VideoMeta {
  duration: number | null;
  width: number | null;
  height: number | null;
}

/** 上传前读本地文件元数据；读不到就返回 null，让页面只展示拿得到的信息。 */
export function readVideoMeta(file: File): Promise<VideoMeta> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    const finish = (meta: VideoMeta) => {
      URL.revokeObjectURL(url);
      resolve(meta);
    };
    video.onloadedmetadata = () =>
      finish({
        duration: Number.isFinite(video.duration) ? video.duration : null,
        width: video.videoWidth || null,
        height: video.videoHeight || null,
      });
    video.onerror = () => finish({ duration: null, width: null, height: null });
    video.src = url;
  });
}

/** 采样帧按 time_sec 升序，取最后一个 <= t 的帧。 */
export function findFrameIndex(frames: VisualFrame[], time: number): number {
  let lo = 0;
  let hi = frames.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const t = frames[mid].time_sec;
    if (t <= time + 0.001) {
      found = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found;
}

export function frameAt(frames: VisualFrame[], time: number): VisualFrame | null {
  const index = findFrameIndex(frames, time);
  return index >= 0 ? frames[index] : null;
}

/** 语音段按 start 升序，取覆盖 t 的段。 */
export function speechAt(speech: SpeechSegment[], time: number): SpeechSegment | null {
  let lo = 0;
  let hi = speech.length - 1;
  let found: SpeechSegment | null = null;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const seg = speech[mid];
    if (seg.start <= time + 0.001) {
      found = seg;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return found && time <= found.end + 0.2 ? found : null;
}

export interface PersonStat {
  name: string;
  known: boolean;
  frames: number;
  first: number;
  last: number;
}

export function derivePeople(timeline: Timeline | null): PersonStat[] {
  if (!timeline) return [];
  const map = new Map<string, PersonStat>();
  for (const frame of timeline.visual.frames) {
    const seen = new Set<string>();
    for (const face of frame.faces ?? []) {
      const name = face.known && face.name ? String(face.name) : "未知人物";
      if (seen.has(name)) continue;
      seen.add(name);
      const stat = map.get(name);
      if (stat) {
        stat.frames += 1;
        stat.last = frame.time_sec;
      } else {
        map.set(name, {
          name,
          known: Boolean(face.known && face.name),
          frames: 1,
          first: frame.time_sec,
          last: frame.time_sec,
        });
      }
    }
  }
  return [...map.values()].sort((a, b) => {
    if (a.known !== b.known) return a.known ? -1 : 1;
    return b.frames - a.frames;
  });
}

export interface ObjectStat {
  label: string;
  labelZh: string;
  detections: number;
  frames: number;
  avgConfidence: number;
  first: number;
  last: number;
}

export function deriveObjects(timeline: Timeline | null): ObjectStat[] {
  if (!timeline) return [];
  const map = new Map<string, ObjectStat & { confidenceSum: number }>();
  for (const frame of timeline.visual.frames) {
    const seen = new Set<string>();
    for (const object of frame.objects ?? []) {
      const label = object.label;
      if (!label || label === "person") continue;
      const isNewFrame = !seen.has(label);
      seen.add(label);
      const stat = map.get(label);
      if (stat) {
        stat.detections += 1;
        stat.confidenceSum += object.confidence || 0;
        if (isNewFrame) stat.frames += 1;
        stat.last = frame.time_sec;
      } else {
        map.set(label, {
          label,
          labelZh: labelZh(label),
          detections: 1,
          frames: 1,
          avgConfidence: 0,
          confidenceSum: object.confidence || 0,
          first: frame.time_sec,
          last: frame.time_sec,
        });
      }
    }
  }
  return [...map.values()]
    .map(({ confidenceSum, ...stat }) => ({
      ...stat,
      avgConfidence: stat.detections ? confidenceSum / stat.detections : 0,
    }))
    .sort((a, b) => b.frames - a.frames || b.detections - a.detections);
}

export interface SceneStat {
  scene: string;
  frames: number;
  first: number;
  last: number;
  labels: string[];
}

export function deriveScenes(timeline: Timeline | null): SceneStat[] {
  if (!timeline) return [];
  const map = new Map<string, SceneStat & { labelCount: Map<string, number> }>();
  for (const frame of timeline.visual.frames) {
    const labels = (frame.objects ?? []).map((o) => o.label).filter((l) => l && l !== "person");
    const scene = classifyScene(labels);
    if (!scene) continue;
    const stat = map.get(scene);
    if (stat) {
      stat.frames += 1;
      stat.last = frame.time_sec;
      for (const label of labels) {
        stat.labelCount.set(label, (stat.labelCount.get(label) || 0) + 1);
      }
    } else {
      const labelCount = new Map<string, number>();
      for (const label of labels) labelCount.set(label, (labelCount.get(label) || 0) + 1);
      map.set(scene, {
        scene,
        frames: 1,
        first: frame.time_sec,
        last: frame.time_sec,
        labels: [],
        labelCount,
      });
    }
  }
  return [...map.values()]
    .map(({ labelCount, ...stat }) => ({
      ...stat,
      labels: [...labelCount.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([label]) => labelZh(label)),
    }))
    .sort((a, b) => b.frames - a.frames);
}

export interface SpeechBlock {
  id: string;
  start: number;
  end: number;
  speaker: string;
  text: string;
  segments: number;
}

/** 相邻同说话人、间隔 <= 1.5s 的段合并成一条，避免 100+ 段把时间线塞爆。 */
export function groupSpeech(speech: SpeechSegment[]): SpeechBlock[] {
  const blocks: SpeechBlock[] = [];
  for (const seg of [...speech].sort((a, b) => a.start - b.start)) {
    const speaker = seg.speaker_id || "未知说话人";
    const last = blocks[blocks.length - 1];
    if (last && seg.start - last.end <= 1.5 && speaker === last.speaker) {
      last.end = Math.max(last.end, seg.end);
      last.text = [last.text, seg.text].filter(Boolean).join(" ").trim();
      last.segments += 1;
    } else {
      blocks.push({
        id: seg.segment_id || `speech-${seg.start.toFixed(2)}`,
        start: seg.start,
        end: seg.end,
        speaker,
        text: seg.text || "",
        segments: 1,
      });
    }
  }
  return blocks;
}

export function totalSpeechSeconds(speech: SpeechSegment[]): number {
  return speech.reduce((sum, seg) => sum + Math.max(0, seg.end - seg.start), 0);
}

export type EventKind = "fused" | "speech" | "visual";

export interface DerivedEvent {
  id: string;
  start: number;
  end: number;
  kind: EventKind;
  title: string;
  detail: string;
  speaker?: string;
  objects: string[];
  persons: string[];
}

function excerpt(text: string, limit = 40): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > limit ? `${clean.slice(0, limit)}…` : clean;
}

/**
 * 在真实分析结果上做一次「时间轴对齐」：
 * 语音段 + 视觉采样帧 -> 语音事件 / 视觉事件 / 融合事件。
 * 这只是把后端已产出的两条流按时间对齐展示，不冒充记忆库里的融合事件。
 */
export function deriveEvents(timeline: Timeline | null): DerivedEvent[] {
  if (!timeline) return [];
  const frames = timeline.visual.frames;
  const speech = timeline.speech;

  interface Open {
    start: number;
    end: number;
    labels: Set<string>;
    names: Set<string>;
    speaker: string | null;
    texts: string[];
    unknown: boolean;
  }
  let open: Open | null = null;
  const events: DerivedEvent[] = [];

  const close = () => {
    if (!open) return;
    const objects = [...new Set([...open.labels].map(labelZh))].slice(0, 4);
    const persons = [...open.names];
    const speechText = open.texts.join(" ").replace(/\s+/g, " ").trim();
    const hasVisual = objects.length > 0 || persons.length > 0 || open.unknown;
    const kind: EventKind = speechText ? (hasVisual ? "fused" : "speech") : "visual";
    const title = speechText
      ? excerpt(speechText, 38)
      : objects.length
        ? `画面中出现 ${objects.slice(0, 3).join("、")}`
        : persons.length
          ? `${persons.join("、")} 出现在画面中`
          : "画面持续";
    const detailParts: string[] = [];
    if (speechText) detailParts.push(`「${speechText}」`);
    if (persons.length) detailParts.push(`人物：${persons.join("、")}`);
    if (open.unknown) detailParts.push("含未识别人物");
    if (objects.length) detailParts.push(`物体：${objects.join("、")}`);
    events.push({
      id: `event-${events.length + 1}`,
      start: open.start,
      end: open.end,
      kind,
      title,
      detail: detailParts.join(" · ") || "视觉画面持续",
      speaker: open.speaker || undefined,
      objects,
      persons,
    });
    open = null;
  };

  for (const frame of frames) {
    const time = frame.time_sec;
    const seg = speechAt(speech, time);
    const speaker = seg?.speaker_id || null;
    const labels = new Set(
      (frame.objects ?? []).map((o) => o.label).filter((l) => l && l !== "person"),
    );
    const names = new Set(
      (frame.faces ?? []).filter((f) => f.known && f.name).map((f) => String(f.name)),
    );
    const unknown = (frame.faces ?? []).some((f) => !f.known);
    const speaking = Boolean(seg);

    if (!open) {
      open = {
        start: time,
        end: seg ? Math.max(time, seg.end) : time,
        labels,
        names,
        speaker,
        texts: seg ? [seg.text] : [],
        unknown,
      };
      continue;
    }

    const gap = time - open.end;
    const sameSpeaker = !speaker || !open.speaker || speaker === open.speaker;
    const speechContinues = speaking === (open.texts.length > 0);
    // 语音按「连续同说话人」切分；纯视觉段按最长 8s 切分，避免一段画面拉得太长
    const maxSpan = speechContinues ? 12 : 8;
    const withinSpan = time - open.start <= maxSpan;

    if (gap <= 2.6 && sameSpeaker && speechContinues && withinSpan) {
      open.end = seg ? Math.max(time, seg.end) : time;
      labels.forEach((label) => open!.labels.add(label));
      names.forEach((name) => open!.names.add(name));
      open.unknown = open.unknown || unknown;
      if (seg && !open.texts.includes(seg.text)) open.texts.push(seg.text);
    } else {
      close();
      open = {
        start: time,
        end: seg ? Math.max(time, seg.end) : time,
        labels: new Set(labels),
        names,
        speaker,
        texts: seg ? [seg.text] : [],
        unknown,
      };
    }
  }
  close();
  return events;
}

export function activeEvent(events: DerivedEvent[], time: number): DerivedEvent | null {
  return events.find((event) => time + 0.05 >= event.start && time <= event.end + 2.2) ?? null;
}

export type EventKindLabel = { label: string; tone: "default" | "secondary" | "success" | "warning" | "destructive" };

export const EVENT_KIND_META: Record<EventKind, EventKindLabel> = {
  fused: { label: "融合事件", tone: "default" },
  speech: { label: "语音事件", tone: "secondary" },
  visual: { label: "视觉事件", tone: "warning" },
};
