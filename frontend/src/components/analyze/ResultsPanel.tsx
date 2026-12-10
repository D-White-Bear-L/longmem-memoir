import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Clock,
  Film,
  Hash,
  MapPin,
  MessageSquare,
  Mic,
  ScanEye,
  Sparkles,
  Users,
} from "lucide-react";
import type { JobDetail, Timeline } from "@/api/types";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { TabsContent, TabsList, TabsRoot, TabsTrigger } from "@/components/ui/Tabs";
import {
  activeEvent,
  deriveEvents,
  deriveObjects,
  derivePeople,
  deriveScenes,
  formatClock,
  groupSpeech,
  totalSpeechSeconds,
  EVENT_KIND_META,
  type EventKind,
} from "@/lib/analyze";
import {
  cn,
} from "@/lib/utils";

interface ResultsPanelProps {
  timeline: Timeline;
  job: JobDetail;
  activeTime: number;
  onSeek: (seconds: number) => void;
  className?: string;
}

const KIND_BAR: Record<EventKind, string> = {
  fused: "bg-[var(--color-brand)]",
  speech: "bg-[var(--color-brand-2)]",
  visual: "bg-[var(--color-warning)]",
};

export function ResultsPanel({
  timeline,
  job,
  activeTime,
  onSeek,
  className,
}: ResultsPanelProps) {
  const [speakerFilter, setSpeakerFilter] = useState("all");

  useEffect(() => {
    setSpeakerFilter("all");
  }, [timeline]);

  const people = useMemo(() => derivePeople(timeline), [timeline]);
  const objects = useMemo(() => deriveObjects(timeline), [timeline]);
  const scenes = useMemo(() => deriveScenes(timeline), [timeline]);
  const speech = useMemo(() => groupSpeech(timeline.speech), [timeline]);
  const events = useMemo(() => deriveEvents(timeline), [timeline]);
  const active = activeEvent(events, activeTime);

  const duration =
    timeline.meta.duration_sec ||
    timeline.visual.frames.at(-1)?.time_sec ||
    0;
  const speechSeconds = totalSpeechSeconds(timeline.speech);
  const knownPeople = people.filter((person) => person.known);
  const unknownFrames = people.find((person) => !person.known)?.frames ?? 0;
  const speakers = [...new Set(speech.map((block) => block.speaker))];
  const filteredSpeech =
    speakerFilter === "all" ? speech : speech.filter((block) => block.speaker === speakerFilter);
  const memoryEvents = job.memory?.events ?? job.summary?.memory?.events ?? null;
  const vision = job.vision_profile;

  const summary = useMemo(() => {
    const parts: string[] = [];
    if (knownPeople.length) {
      parts.push(`识别到 ${knownPeople.slice(0, 3).map((p) => p.name).join("、")} 等 ${knownPeople.length} 位人物`);
    } else if (unknownFrames > 0) {
      parts.push("画面中检测到人物，但身份尚未识别");
    } else {
      parts.push("画面中暂未检测到人物");
    }
    if (objects.length) {
      parts.push(
        `包含 ${objects.slice(0, 5).map((o) => o.labelZh).join("、")} 等 ${objects.length} 类物体`,
      );
    }
    if (scenes.length) {
      parts.push(`场景主要集中在${scenes.slice(0, 2).map((s) => s.scene).join("、")}`);
    }
    parts.push(`语音共 ${timeline.speech.length} 段（${formatClock(speechSeconds)}）`);
    return parts.join("；") + "。";
  }, [knownPeople, unknownFrames, objects, scenes, timeline.speech.length, speechSeconds]);

  const infoRows: { label: string; value: string; icon: typeof Film }[] = [
    { label: "视频文件", value: timeline.meta.video || job.name || "—", icon: Film },
    {
      label: "时长 / 分辨率",
      value: `${formatClock(duration)} · ${timeline.visual.width}×${timeline.visual.height}`,
      icon: Clock,
    },
    {
      label: "视觉采样",
      value: `${timeline.meta.visual_sample_fps ?? "—"} fps · ${timeline.visual.frames.length} 帧`,
      icon: ScanEye,
    },
    {
      label: "视觉档位",
      value: vision ? `${vision.mode} · ${vision.trunk}` : "历史记录未保存",
      icon: Sparkles,
    },
    {
      label: "语音来源",
      value:
        timeline.meta.asr_provider ||
        timeline.meta.asr_service ||
        job.asr_kind ||
        (timeline.meta.asr_off ? "仅视觉" : "—"),
      icon: Mic,
    },
    {
      label: "入库事件",
      value:
        memoryEvents != null
          ? `${memoryEvents} 个事件${job.memory?.images != null ? ` · ${job.memory.images} 张图` : ""}`
          : "任务尚未入库",
      icon: Hash,
    },
  ];

  return (
    <div className={cn("space-y-5", className)}>
      {/* 统计条：一个整体，不堆 KPI 卡片 */}
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-border)] sm:grid-cols-4">
        <StatCell icon={Users} label="人物" value={people.length} hint={knownPeople.length ? `${knownPeople.length} 位已识别` : unknownFrames ? "身份未识别" : "未检出"} />
        <StatCell icon={Box} label="物体" value={objects.length} hint="按类别去重" />
        <StatCell icon={MapPin} label="场景" value={scenes.length} hint={scenes[0]?.scene ?? "未归纳"} />
        <StatCell icon={MessageSquare} label="语音" value={formatClock(speechSeconds)} hint={`${timeline.speech.length} 段`} />
      </div>

      {/* 内容摘要 */}
      <Card className="p-5">
        <p className="text-body leading-7">{summary}</p>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {vision && (
            <>
              <Badge variant="secondary">{vision.mode}</Badge>
              <Badge variant="outline">{vision.trunk}</Badge>
              <Badge variant="outline">{vision.speed}</Badge>
              {vision.supplement === "已挂 YOLOE" && <Badge variant="outline">物品补充</Badge>}
            </>
          )}
          {memoryEvents != null && <Badge variant="success">已入库 {memoryEvents} 事件</Badge>}
        </div>
      </Card>

      <TabsRoot defaultValue="overview">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 p-1">
          <TabsTrigger value="overview">概览</TabsTrigger>
          <TabsTrigger value="people">
            人物
            <span className="text-label text-[var(--color-muted-foreground)]">{people.length}</span>
          </TabsTrigger>
          <TabsTrigger value="objects">
            物体
            <span className="text-label text-[var(--color-muted-foreground)]">{objects.length}</span>
          </TabsTrigger>
          <TabsTrigger value="speech">
            语音
            <span className="text-label text-[var(--color-muted-foreground)]">{speech.length}</span>
          </TabsTrigger>
          <TabsTrigger value="events">
            事件
            <span className="text-label text-[var(--color-muted-foreground)]">{events.length}</span>
          </TabsTrigger>
        </TabsList>

        {/* ---------------- 概览 ---------------- */}
        <TabsContent value="overview">
          <Card className="p-5">
            <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {infoRows.map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--color-muted)] text-[var(--color-muted-foreground)]">
                    <Icon size={13} strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-label text-[var(--color-muted-foreground)]">{label}</p>
                    <p className="mt-0.5 break-words text-caption leading-5" title={value}>
                      {value}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {scenes.length > 0 && (
              <div className="mt-5 border-t border-[var(--color-border)] pt-4">
                <p className="text-label font-medium text-[var(--color-muted-foreground)]">场景分布</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {scenes.slice(0, 6).map((scene) => (
                    <button
                      key={scene.scene}
                      type="button"
                      onClick={() => onSeek(scene.first)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-muted)]/50 px-2.5 py-1 text-label transition-colors hover:border-[var(--color-brand-border)] hover:text-[var(--color-foreground)]"
                      title={`跳到 ${formatClock(scene.first)}`}
                    >
                      <MapPin size={11} className="text-[var(--color-brand)]" />
                      {scene.scene}
                      <span className="text-[var(--color-muted-foreground)]">
                        {scene.frames} 帧
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </TabsContent>

        {/* ---------------- 人物 ---------------- */}
        <TabsContent value="people">
          <Card className="p-5">
            {people.length === 0 ? (
              <EmptyState
                icon={Users}
                title="未检测到人物"
                description="当前视频的视觉采样帧里没有识别出人脸，可能是第一视角或人物较远。"
                className="py-10"
              />
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {people.map((person) => (
                  <button
                    key={person.name}
                    type="button"
                    onClick={() => onSeek(person.first)}
                    className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)]/40 p-3 text-left transition-colors hover:border-[var(--color-brand-border)] hover:bg-[var(--color-brand-soft)]/40"
                  >
                    <span
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold",
                        person.known
                          ? "brand-gradient text-[var(--color-brand-foreground)]"
                          : "bg-[var(--color-muted)] text-[var(--color-muted-foreground)]",
                      )}
                    >
                      {person.known ? person.name.slice(0, 1) : "?"}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-medium">{person.name}</span>
                        {!person.known && <Badge variant="warning">未识别</Badge>}
                      </span>
                      <span className="mt-1 block text-label text-[var(--color-muted-foreground)]">
                        出现 {person.frames} 帧 · {formatClock(person.first)} – {formatClock(person.last)}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}
            <p className="mt-4 text-label leading-5 text-[var(--color-muted-foreground)]">
              人物来自本地视觉采样的已注册人脸；「未识别」表示检测到人脸但不在已知人物库中。点击卡片可跳到首次出现位置。
            </p>
          </Card>
        </TabsContent>

        {/* ---------------- 物体 ---------------- */}
        <TabsContent value="objects">
          <Card className="p-5">
            {objects.length === 0 ? (
              <EmptyState
                icon={Box}
                title="未检测到物体"
                description="这份分析结果里没有可展示的物体标签。"
                className="py-10"
              />
            ) : (
              <div className="max-h-[520px] space-y-1 overflow-y-auto pr-1">
                {objects.slice(0, 60).map((object) => (
                  <button
                    key={object.label}
                    type="button"
                    onClick={() => onSeek(object.first)}
                    className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-[var(--color-muted)]/70"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
                      <Box size={14} strokeWidth={1.8} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-2">
                        <span className="truncate text-sm font-medium">{object.labelZh}</span>
                        {object.labelZh !== object.label && (
                          <span className="truncate text-label text-[var(--color-muted-foreground)]">
                            {object.label}
                          </span>
                        )}
                      </span>
                      <span className="mt-1 flex items-center gap-2">
                        <span className="h-1 min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--color-muted)]">
                          <span
                            className="block h-full rounded-full bg-[var(--color-brand-2)]"
                            style={{ width: `${Math.round(object.avgConfidence * 100)}%` }}
                          />
                        </span>
                        <span className="shrink-0 text-label tabular-nums text-[var(--color-muted-foreground)]">
                          置信 {object.avgConfidence.toFixed(2)}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 text-right text-label text-[var(--color-muted-foreground)]">
                      <span className="block">{object.frames} 帧</span>
                      <span className="mt-0.5 block tabular-nums">{formatClock(object.first)}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
            <p className="mt-4 text-label leading-5 text-[var(--color-muted-foreground)]">
              按采样帧去重统计
              {objects.length > 60 ? `，共 ${objects.length} 类，当前显示前 60 类` : ""}
              ；点击一行可跳到该物体首次出现的位置。
            </p>
          </Card>
        </TabsContent>

        {/* ---------------- 语音 ---------------- */}
        <TabsContent value="speech">
          <Card className="p-5">
            {speech.length === 0 ? (
              <EmptyState
                icon={Mic}
                title="没有语音片段"
                description="任务可能以「仅视觉」模式运行，或语音服务没有返回结果。"
                className="py-10"
              />
            ) : (
              <>
                {speakers.length > 1 && (
                  <div className="mb-3 flex flex-wrap gap-1.5">
                    <FilterChip
                      active={speakerFilter === "all"}
                      onClick={() => setSpeakerFilter("all")}
                    >
                      全部
                    </FilterChip>
                    {speakers.map((speaker) => (
                      <FilterChip
                        key={speaker}
                        active={speakerFilter === speaker}
                        onClick={() => setSpeakerFilter(speaker)}
                      >
                        {speaker}
                      </FilterChip>
                    ))}
                  </div>
                )}
                <div className="max-h-[520px] space-y-1 overflow-y-auto pr-1">
                  {filteredSpeech.map((block) => {
                    const isActive =
                      activeTime + 0.2 >= block.start && activeTime <= block.end + 0.6;
                    return (
                      <button
                        key={block.id}
                        type="button"
                        onClick={() => onSeek(block.start)}
                        className={cn(
                          "flex w-full items-start gap-3 rounded-lg border px-2.5 py-2 text-left transition-colors",
                          isActive
                            ? "border-[var(--color-brand-border)] bg-[var(--color-brand-soft)]"
                            : "border-transparent hover:bg-[var(--color-muted)]/70",
                        )}
                      >
                        <span className="w-11 shrink-0 rounded-md bg-[var(--color-muted)] px-1 py-0.5 text-center text-label tabular-nums text-[var(--color-muted-foreground)]">
                          {formatClock(block.start)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="text-caption leading-6">{block.text}</span>
                          <span className="mt-1 flex flex-wrap items-center gap-x-2 text-label text-[var(--color-muted-foreground)]">
                            <span className="inline-flex items-center gap-1">
                              <Mic size={10} />
                              {block.speaker}
                            </span>
                            {block.segments > 1 && <span>· 合并 {block.segments} 段</span>}
                            <span>· {formatClock(block.end - block.start)}</span>
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
            <p className="mt-4 text-label leading-5 text-[var(--color-muted-foreground)]">
              相邻同说话人、间隔 1.5 秒内的片段会合并展示；点击任意片段跳转到对应时间。
            </p>
          </Card>
        </TabsContent>

        {/* ---------------- 事件 ---------------- */}
        <TabsContent value="events">
          <Card className="p-5">
            {events.length === 0 ? (
              <EmptyState
                icon={Sparkles}
                title="暂无可对齐的事件"
                description="这份结果里没有语音段或视觉采样帧，无法生成时间轴事件。"
                className="py-10"
              />
            ) : (
              <>
                {/* 事件分布条 */}
                <div className="relative h-2.5 overflow-hidden rounded-full bg-[var(--color-muted)]">
                  {events.map((event) => (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => onSeek(event.start)}
                      aria-label={`${formatClock(event.start)} ${EVENT_KIND_META[event.kind].label}`}
                      title={`${formatClock(event.start)} · ${event.title}`}
                      className={cn(
                        "absolute inset-y-0 min-w-[2px] opacity-85 transition-opacity hover:opacity-100",
                        KIND_BAR[event.kind],
                        event.id === active?.id && "opacity-100 ring-1 ring-[var(--color-foreground)]/40",
                      )}
                      style={{
                        left: `${(event.start / Math.max(0.1, duration)) * 100}%`,
                        width: `${Math.max(0.35, ((event.end - event.start) / Math.max(0.1, duration)) * 100)}%`,
                      }}
                    />
                  ))}
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-label text-[var(--color-muted-foreground)]">
                  {(Object.keys(EVENT_KIND_META) as EventKind[]).map((kind) => (
                    <span key={kind} className="inline-flex items-center gap-1.5">
                      <span className={cn("h-2 w-2 rounded-full", KIND_BAR[kind])} />
                      {EVENT_KIND_META[kind].label}
                    </span>
                  ))}
                  <span className="ml-auto tabular-nums">共 {events.length} 条</span>
                </div>

                <div className="mt-4 max-h-[520px] space-y-1 overflow-y-auto pr-1">
                  {events.map((event) => {
                    const kindMeta = EVENT_KIND_META[event.kind];
                    const isActive = event.id === active?.id;
                    return (
                      <button
                        key={event.id}
                        type="button"
                        onClick={() => onSeek(event.start)}
                        className={cn(
                          "flex w-full items-start gap-3 rounded-lg border px-2.5 py-2 text-left transition-colors",
                          isActive
                            ? "border-[var(--color-brand-border)] bg-[var(--color-brand-soft)]"
                            : "border-transparent hover:bg-[var(--color-muted)]/70",
                        )}
                      >
                        <span className="flex w-16 shrink-0 flex-col items-start gap-1">
                          <span className="rounded-md bg-[var(--color-muted)] px-1.5 py-0.5 text-label tabular-nums text-[var(--color-muted-foreground)]">
                            {formatClock(event.start)}
                          </span>
                          <Badge variant={kindMeta.tone}>{kindMeta.label}</Badge>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-caption font-medium">{event.title}</span>
                          <span className="mt-1 line-clamp-2 block text-label leading-5 text-[var(--color-muted-foreground)]">
                            {event.detail}
                          </span>
                          {(event.objects.length > 0 || event.persons.length > 0) && (
                            <span className="mt-1.5 flex flex-wrap gap-1">
                              {event.persons.map((name) => (
                                <span
                                  key={`p-${name}`}
                                  className="rounded-full border border-[var(--color-border)] px-1.5 py-0.5 text-label"
                                >
                                  {name}
                                </span>
                              ))}
                              {event.objects.slice(0, 3).map((label, index) => (
                                <span
                                  key={`o-${label}-${index}`}
                                  className="rounded-full bg-[var(--color-brand-soft)] px-1.5 py-0.5 text-label text-[var(--color-brand)]"
                                >
                                  {label}
                                </span>
                              ))}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
            <p className="mt-4 text-label leading-5 text-[var(--color-muted-foreground)]">
              时间轴事件由真实语音段与视觉采样帧按时间对齐生成，用于快速浏览；
              {memoryEvents != null
                ? `记忆库中另有 ${memoryEvents} 条入库融合事件，可在「记忆检索」中查询。`
                : "任务尚未写入长期记忆库。"}
            </p>
          </Card>
        </TabsContent>
      </TabsRoot>
    </div>
  );
}

function StatCell({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Users;
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="bg-[var(--color-card)] p-4">
      <div className="flex items-center gap-1.5 text-label text-[var(--color-muted-foreground)]">
        <Icon size={12} strokeWidth={1.8} className="text-[var(--color-brand)]" />
        {label}
      </div>
      <p className="mt-1.5 text-xl font-semibold leading-none tabular-nums tracking-[var(--tracking-tight)]">
        {value}
      </p>
      {hint && <p className="mt-1.5 truncate text-label text-[var(--color-muted-foreground)]">{hint}</p>}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-2.5 py-1 text-label transition-colors",
        active
          ? "border-[var(--color-brand-border)] bg-[var(--color-brand-soft)] text-[var(--color-foreground)]"
          : "border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)]",
      )}
    >
      {children}
    </button>
  );
}
