import { useEffect, useState, type ReactNode } from "react";
import { CornerDownRight, Sparkles } from "lucide-react";
import type { MemoryHit, MemoryQueryResult } from "@/api/types";
import { queryMemory } from "@/api/memory";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { toast } from "@/components/ui/Toast";
import { LiquidComposer, type ComposerState } from "@/components/effects/LiquidComposer";
import { formatClock } from "@/lib/analyze";
import { cn } from "@/lib/utils";

interface MemoryComposerProps {
  currentJobId?: string;
  currentVideoName?: string;
  onSeek?: (seconds: number) => void;
  disabled?: boolean;
  className?: string;
}

const SUGGESTIONS = [
  "这段视频里发生了什么？",
  "视频里出现了哪些人？",
  "有哪些物体被识别出来？",
];

export function MemoryComposer({
  currentJobId,
  currentVideoName,
  onSeek,
  disabled = false,
  className,
}: MemoryComposerProps) {
  const [value, setValue] = useState("");
  const [state, setState] = useState<ComposerState>("idle");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<MemoryQueryResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 切换视频时清掉上一段视频的问答结果，避免张冠李戴
  useEffect(() => {
    setResult(null);
    setError(null);
    setValue("");
  }, [currentJobId]);

  async function ask(question = value) {
    const text = question.trim();
    if (!text || busy) return;
    setBusy(true);
    setError(null);
    setState("thinking");
    try {
      const data = await queryMemory(text, 8);
      setResult(data);
      setState("idle");
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message);
      setState("idle");
      toast.error("问答失败", { description: message });
    } finally {
      setBusy(false);
    }
  }

  const hits = result?.hits ?? [];
  const currentHits = hits.filter(
    (hit) => currentJobId && hit.event_id.startsWith(`${currentJobId}__`),
  );

  return (
    <Card className={cn("p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-body font-semibold tracking-[var(--tracking-tight)]">AI 问答</h2>
          <p className="mt-1 text-caption leading-5 text-[var(--color-muted-foreground)]">
            基于已经写入记忆库的事件作答
            {currentVideoName ? `，包含「${currentVideoName}」的分析结果` : ""}。
          </p>
        </div>
        <Badge variant="secondary">
          <Sparkles size={10} />
          记忆检索
        </Badge>
      </div>

      <div className="mt-3">
        <LiquidComposer
          compact
          state={disabled ? "idle" : state}
          paused={disabled}
          value={value}
          onChange={setValue}
          onSubmit={() => void ask()}
          placeholder={
            disabled ? "分析完成后即可提问…" : "问问关于这段视频的回忆…"
          }
        />
      </div>

      {!result && !error && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={disabled || busy}
              onClick={() => {
                setValue(suggestion);
                void ask(suggestion);
              }}
              className="rounded-full border border-[var(--color-border)] px-2.5 py-1 text-label text-[var(--color-muted-foreground)] transition-colors hover:border-[var(--color-brand-border)] hover:bg-[var(--color-brand-soft)]/50 hover:text-[var(--color-foreground)] disabled:pointer-events-none disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {busy && (
        <p className="mt-3 flex items-center gap-1.5 text-label text-[var(--color-muted-foreground)]">
          <Sparkles size={11} className="animate-pulse text-[var(--color-brand)]" />
          正在检索记忆库并生成回答…
        </p>
      )}

      {error && (
        <p className="mt-3 rounded-lg border border-[color-mix(in_srgb,var(--color-destructive)_30%,transparent)] bg-[color-mix(in_srgb,var(--color-destructive)_8%,transparent)] px-3 py-2 text-label leading-5 text-[var(--color-destructive)]">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-4 space-y-3">
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)]/50 p-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-label font-medium text-[var(--color-muted-foreground)]">回答</span>
              <Badge variant={result.generated_by === "llm" ? "secondary" : "outline"}>
                {result.generated_by === "llm" ? "模型作答" : "规则模式"}
              </Badge>
              {result.model && (
                <span className="truncate text-label text-[var(--color-muted-foreground)]">
                  {result.model}
                </span>
              )}
              <span className="ml-auto text-label tabular-nums text-[var(--color-muted-foreground)]">
                {hits.length} 条相关记忆
              </span>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-caption leading-6">
              {result.answer || "没有返回回答。"}
            </p>
            {result.note && (
              <p className="mt-1.5 text-label leading-5 text-[var(--color-muted-foreground)]">
                {result.note}
              </p>
            )}
            {currentHits.length > 0 && (
              <p className="mt-2 text-label text-[var(--color-muted-foreground)]">
                其中 {currentHits.length} 条来自当前视频。
              </p>
            )}
          </div>

          {hits.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-label font-medium text-[var(--color-muted-foreground)]">相关记忆</p>
              {hits.slice(0, 5).map((hit) => (
                <HitRow
                  key={hit.event_id}
                  hit={hit}
                  current={Boolean(currentJobId && hit.event_id.startsWith(`${currentJobId}__`))}
                  onSeek={onSeek}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

function HitRow({
  hit,
  current,
  onSeek,
}: {
  hit: MemoryHit;
  current: boolean;
  onSeek?: (seconds: number) => void;
}) {
  const canSeek = current && hit.start_time != null && onSeek;
  const content: ReactNode = (
    <>
      <HitThumb hit={hit} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="shrink-0 text-label tabular-nums text-[var(--color-muted-foreground)]">
            {hit.start_time != null ? formatClock(hit.start_time) : "—"}
            {hit.end_time != null ? ` – ${formatClock(hit.end_time)}` : ""}
          </span>
          {current && <Badge variant="success">当前视频</Badge>}
        </span>
        <span className="mt-1 line-clamp-2 block text-label leading-5 text-[var(--color-muted-foreground)]">
          {hit.speech?.[0] || hit.description || hit.source_video || "记忆片段"}
        </span>
      </span>
      {canSeek && <CornerDownRight size={13} className="mt-1 shrink-0 text-[var(--color-muted-foreground)]" />}
    </>
  );

  const className = cn(
    "flex w-full items-start gap-2.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] p-2.5 text-left",
    canSeek
      ? "transition-colors hover:border-[var(--color-brand-border)] hover:bg-[var(--color-brand-soft)]/40"
      : "opacity-90",
  );

  if (!canSeek) return <div className={className}>{content}</div>;
  return (
    <button type="button" className={className} onClick={() => onSeek?.(hit.start_time ?? 0)}>
      {content}
    </button>
  );
}

function HitThumb({ hit }: { hit: MemoryHit }) {
  const url = hit.cover?.url;
  if (!url || !/^https?:\/\//i.test(url)) return null;
  return (
    <img
      src={url}
      alt=""
      loading="lazy"
      onError={(event) => {
        event.currentTarget.style.display = "none";
      }}
      className="mt-0.5 h-12 w-16 shrink-0 rounded-md object-cover"
    />
  );
}
