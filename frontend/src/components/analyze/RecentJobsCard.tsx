import { Film, Pause, Play, RefreshCw } from "lucide-react";
import type { JobBrief, QueueState } from "@/api/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatRelativeTime } from "@/lib/format";
import { JOB_STATUS_META } from "@/lib/status";
import { cn } from "@/lib/utils";

interface RecentJobsCardProps {
  jobs: JobBrief[];
  selectedId: string | null;
  queue: QueueState | null;
  onSelect: (id: string) => void;
  onToggleQueue: () => void;
  onRefresh: () => void;
  refreshing?: boolean;
  className?: string;
}

export function RecentJobsCard({
  jobs,
  selectedId,
  queue,
  onSelect,
  onToggleQueue,
  onRefresh,
  refreshing = false,
  className,
}: RecentJobsCardProps) {
  const visible = jobs.slice(0, 8);
  return (
    <Card className={cn("overflow-hidden", className)}>
      <div className="flex items-center justify-between gap-2 px-5 pt-5">
        <div className="min-w-0">
          <h2 className="text-body font-semibold tracking-[var(--tracking-tight)]">最近视频</h2>
          <p className="mt-1 text-label text-[var(--color-muted-foreground)]">
            {queue?.pending ? `队列中还有 ${queue.pending} 个任务` : "切换任务会保留上传与分析结果"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onRefresh}
            aria-label="刷新任务"
            title="刷新任务"
          >
            <RefreshCw size={14} className={cn(refreshing && "animate-spin")} />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleQueue}
            aria-label={queue?.paused ? "恢复排队" : "暂停排队"}
            title={queue?.paused ? "恢复排队" : "暂停排队（不启动新任务）"}
          >
            {queue?.paused ? <Play size={14} /> : <Pause size={14} />}
          </Button>
        </div>
      </div>

      <div className="mt-3 max-h-[360px] space-y-1 overflow-y-auto px-2.5 pb-3">
        {visible.length === 0 ? (
          <EmptyState
            icon={Film}
            title="还没有任务"
            description="上传一段视频后，这里会出现分析记录。"
            className="py-10"
          />
        ) : (
          visible.map((job) => {
            const meta = JOB_STATUS_META[job.status];
            const active = job.id === selectedId;
            const coverage = job.coverage;
            return (
              <button
                key={job.id}
                type="button"
                onClick={() => onSelect(job.id)}
                className={cn(
                  "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
                  active
                    ? "bg-[var(--color-brand-soft)]"
                    : "hover:bg-[var(--color-muted)]/70",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                    active
                      ? "bg-[var(--color-card)] text-[var(--color-brand)] shadow-xs"
                      : "bg-[var(--color-muted)] text-[var(--color-muted-foreground)]",
                  )}
                >
                  <Film size={14} strokeWidth={1.8} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="min-w-0 flex-1 truncate text-sm font-medium" title={job.name}>
                      {job.name || job.id}
                    </span>
                    <Badge variant={meta.tone}>{meta.label}</Badge>
                  </span>
                  <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-label text-[var(--color-muted-foreground)]">
                    <span>{job.builtin ? "内置示例" : formatRelativeTime(job.created_at)}</span>
                    {coverage?.speech != null && <span>· 语音 {coverage.speech}</span>}
                    {coverage?.persons != null && <span>· {coverage.persons} 人</span>}
                    {coverage?.objects != null && <span>· {coverage.objects} 类物</span>}
                    {job.superseded_by && <span className="text-[var(--color-warning)]">· 已被取代</span>}
                  </span>
                </span>
              </button>
            );
          })
        )}
      </div>
    </Card>
  );
}
