import {
  CheckCircle2,
  Circle,
  CircleAlert,
  Loader2,
  MinusCircle,
  RefreshCw,
  RotateCcw,
  ScrollText,
  Square,
  Trash2,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import type { JobDetail, JobStepState, QueueState } from "@/api/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { JOB_STATUS_META } from "@/lib/status";
import { formatClock } from "@/lib/analyze";
import { cn } from "@/lib/utils";

interface JobStatusPanelProps {
  job: JobDetail;
  queue: QueueState | null;
  onCancel: () => void;
  onRetry: () => void;
  onShowLog: () => void;
  onDelete?: () => void;
  onRestore?: () => void;
  className?: string;
}

const STEP_ICONS: Record<JobStepState, typeof Circle> = {
  done: CheckCircle2,
  running: Loader2,
  failed: XCircle,
  skipped: MinusCircle,
  pending: Circle,
};

export function JobStatusPanel({
  job,
  queue,
  onCancel,
  onRetry,
  onShowLog,
  onDelete,
  onRestore,
  className,
}: JobStatusPanelProps) {
  const meta = JOB_STATUS_META[job.status];
  const busy = job.status === "queued" || job.status === "processing";
  const steps = Object.values(job.steps ?? {});
  const progress = Math.max(0, Math.min(100, job.progress ?? 0));
  const warnings = Object.entries(job.warnings ?? {}).filter(([, text]) => Boolean(text));
  const summary = job.summary;
  const speechSegments =
    summary?.asr?.segments ?? summary?.merged?.speech ?? job.coverage?.speech ?? null;
  const frames = summary?.vision?.frames ?? summary?.merged?.frames ?? null;
  const memoryEvents = job.memory?.events ?? summary?.memory?.events ?? job.coverage?.events ?? null;
  const duration = summary?.source?.duration_sec ?? null;
  const visionMode = job.vision_profile?.mode;

  return (
    <Card className={cn("p-5", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-body font-semibold tracking-[var(--tracking-tight)]">
              {job.name || job.id}
            </h2>
            <Badge variant={meta.tone}>{meta.label}</Badge>
            {job.builtin && <Badge variant="outline">内置示例</Badge>}
            {job.superseded_by && <Badge variant="warning">已被取代</Badge>}
          </div>
          <p className="mt-1 flex flex-wrap gap-x-2 text-label text-[var(--color-muted-foreground)]">
            <span className="tabular-nums">{job.id}</span>
            {job.created_at && <span>· {job.created_at.replace("T", " ")}</span>}
            {job.retry_count ? <span>· 重跑 {job.retry_count} 次</span> : null}
            {queue?.paused && <span>· 队列已暂停</span>}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {busy && (
            <Button variant="outline" size="sm" onClick={onCancel}>
              <Square size={12} fill="currentColor" />
              取消
            </Button>
          )}
          {!job.builtin && !busy && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              <RefreshCw size={13} />
              重新执行
            </Button>
          )}
          {!job.builtin && (
            <Button variant="ghost" size="sm" onClick={onShowLog}>
              <ScrollText size={13} />
              日志
            </Button>
          )}
          {!job.builtin && job.superseded_by && onRestore && (
            <Button variant="ghost" size="sm" onClick={onRestore} title="取消取代标记，让记忆重新参与检索">
              <RotateCcw size={13} />
              恢复
            </Button>
          )}
          {!job.builtin && onDelete && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onDelete}
              aria-label="删除任务"
              title="删除任务"
              className="text-[var(--color-muted-foreground)] hover:text-[var(--color-destructive)]"
            >
              <Trash2 size={14} />
            </Button>
          )}
        </div>
      </div>

      {busy && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--color-muted)]">
              <div
                className="h-full rounded-full bg-[var(--color-brand)] transition-[width] duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="w-9 shrink-0 text-right text-label tabular-nums text-[var(--color-muted-foreground)]">
              {progress}%
            </span>
          </div>
          {steps.length > 0 && (
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {steps.map((step, index) => {
                const Icon = STEP_ICONS[step.state] ?? Circle;
                return (
                  <span
                    key={`${step.label}-${index}`}
                    className={cn(
                      "inline-flex items-center gap-1.5 text-label",
                      step.state === "done" && "text-[var(--color-success)]",
                      step.state === "running" && "text-[var(--color-brand)]",
                      step.state === "failed" && "text-[var(--color-destructive)]",
                      step.state === "skipped" && "text-[var(--color-muted-foreground)] opacity-60",
                      step.state === "pending" && "text-[var(--color-muted-foreground)]",
                    )}
                  >
                    <Icon
                      size={12}
                      className={cn(step.state === "running" && "animate-spin")}
                      strokeWidth={1.9}
                    />
                    {step.label}
                    {step.detail && step.state === "running" && (
                      <span className="text-[var(--color-muted-foreground)]">（{step.detail}）</span>
                    )}
                  </span>
                );
              })}
            </div>
          )}
          {job.message && (
            <p className="text-caption text-[var(--color-muted-foreground)]">{job.message}</p>
          )}
        </div>
      )}

      {job.status === "failed" && (
        <div className="mt-4 rounded-lg border border-[color-mix(in_srgb,var(--color-destructive)_30%,transparent)] bg-[color-mix(in_srgb,var(--color-destructive)_8%,transparent)] p-3">
          <p className="flex items-start gap-2 text-caption leading-6 text-[var(--color-destructive)]">
            <CircleAlert size={15} className="mt-0.5 shrink-0" />
            <span>{String(job.error || "未知错误").split("\n")[0]}</span>
          </p>
          <p className="mt-1 pl-6 text-label text-[var(--color-muted-foreground)]">
            可点「日志」查看完整报错，或调整上传选项后重新执行。
          </p>
        </div>
      )}

      {job.status === "cancelled" && (
        <p className="mt-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)]/50 p-3 text-caption text-[var(--color-muted-foreground)]">
          任务已取消，源文件仍在，可点「重新执行」重跑。
        </p>
      )}

      {warnings.length > 0 && (
        <div className="mt-4 space-y-1.5">
          {warnings.map(([kind, text]) => (
            <p
              key={kind}
              className="flex items-start gap-2 rounded-lg border border-[color-mix(in_srgb,var(--color-warning)_30%,transparent)] bg-[color-mix(in_srgb,var(--color-warning)_8%,transparent)] px-3 py-2 text-label leading-5 text-[var(--color-warning)]"
            >
              <TriangleAlert size={13} className="mt-0.5 shrink-0" />
              <span>{text}</span>
            </p>
          ))}
        </div>
      )}

      {job.status === "ready" && (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-label text-[var(--color-muted-foreground)]">
          {duration != null && <span>时长 {formatClock(duration)}</span>}
          {frames != null && <span>视觉 {frames} 帧</span>}
          {speechSegments != null && <span>语音 {speechSegments} 段</span>}
          {memoryEvents != null && <span>入库 {memoryEvents} 事件</span>}
          {visionMode && <span>视觉 {visionMode}</span>}
        </div>
      )}
    </Card>
  );
}
