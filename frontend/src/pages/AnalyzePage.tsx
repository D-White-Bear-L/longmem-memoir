import { useCallback, useEffect, useRef, useState } from "react";
import {
  Film,
  RefreshCw,
  ScanEye,
  Sparkles,
  Upload,
} from "lucide-react";
import { API_BASE_URL } from "@/config";
import {
  ApiError,
  cancelJob,
  deleteJob,
  getJob,
  getJobLog,
  getTimeline,
  listJobs,
  pauseQueue,
  resumeQueue,
  retryJob,
  restoreJob,
  uploadJob,
  type UploadDecision,
} from "@/api/jobs";
import type { JobBrief, JobDetail, QueueState, Timeline } from "@/api/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
} from "@/components/ui/Dialog";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { toast } from "@/components/ui/Toast";
import { PageHeader } from "@/components/layout/PageHeader";
import { UploadPanel, type AnalyzeOptions, type PendingUpload } from "@/components/analyze/UploadPanel";
import { JobStatusPanel } from "@/components/analyze/JobStatusPanel";
import { VideoStage, type VideoStageHandle } from "@/components/analyze/VideoStage";
import { ResultsPanel } from "@/components/analyze/ResultsPanel";
import { RecentJobsCard } from "@/components/analyze/RecentJobsCard";
import { MemoryComposer } from "@/components/analyze/MemoryComposer";
import { formatBytes, readVideoMeta } from "@/lib/analyze";

const ALLOWED_EXT = new Set([
  ".mp4", ".mov", ".m4v", ".mkv", ".avi", ".webm", ".ts", ".mpg", ".mpeg", ".3gp",
]);
const MAX_UPLOAD = 2 * 1024 * 1024 * 1024;

const PIPELINE = [
  { title: "检查视频", description: "读取时长、分辨率与音轨。" },
  { title: "转码", description: "统一为浏览器可播放的 H.264。" },
  { title: "抽取音频", description: "16k 单声道，供语音识别。" },
  { title: "语音识别", description: "火山 / 自建 / 本机多级降级。" },
  { title: "视觉识别", description: "YOLO 主干 + dlib 人脸。" },
  { title: "融合时间轴", description: "把语音与视觉按时间对齐。" },
  { title: "写入记忆", description: "事件与帧图进入长期记忆库。" },
];

interface DuplicateCandidate {
  id?: string;
  created_at?: string;
  status?: string;
  label?: string;
  coverage?: { speech?: number; persons?: number; objects?: number; images?: number };
}

interface DuplicateBody {
  error?: string;
  same_video?: boolean;
  reason?: string;
  candidates?: DuplicateCandidate[];
}

function pickDefault(jobs: JobBrief[]): string | null {
  return (
    jobs.find((job) => !job.builtin && job.status === "ready")?.id ??
    jobs.find((job) => !job.builtin)?.id ??
    jobs[0]?.id ??
    null
  );
}

export default function AnalyzePage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<VideoStageHandle>(null);
  const timelineTokenRef = useRef(0);

  const [jobs, setJobs] = useState<JobBrief[]>([]);
  const [queue, setQueue] = useState<QueueState | null>(null);
  const [asrService, setAsrService] = useState("");
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState<string | null>(null);
  const [refreshingJobs, setRefreshingJobs] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<JobDetail | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [detailNonce, setDetailNonce] = useState(0);

  const [timeline, setTimeline] = useState<Timeline | null>(null);
  const [timelineLoading, setTimelineLoading] = useState(false);
  const [timelineError, setTimelineError] = useState<string | null>(null);
  const [activeTime, setActiveTime] = useState(0);

  const [pending, setPending] = useState<PendingUpload | null>(null);
  const [options, setOptions] = useState<AnalyzeOptions>({
    fast: true,
    open: false,
    weights: "coco",
    asr: "auto",
  });
  const [uploading, setUploading] = useState<{ progress: number; name: string } | null>(null);
  const [duplicate, setDuplicate] = useState<{
    file: File;
    reason?: string;
    candidates: DuplicateCandidate[];
  } | null>(null);

  const [logOpen, setLogOpen] = useState(false);
  const [logLoading, setLogLoading] = useState(false);
  const [logLines, setLogLines] = useState<string[]>([]);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const refreshJobs = useCallback(async (silent = false) => {
    if (!silent) setRefreshingJobs(true);
    try {
      const data = await listJobs();
      const list = data.jobs ?? [];
      setJobs(list);
      setQueue(data.queue ?? null);
      setAsrService(data.asr_service ?? "");
      setJobsError(null);
      setSelectedId((current) =>
        current && list.some((job) => job.id === current) ? current : pickDefault(list),
      );
    } catch (err) {
      if (!silent) {
        setJobsError(
          `无法连接分析服务（${API_BASE_URL}）。请先运行 start_demo.bat，确认 8765 已启动。`,
        );
      }
    } finally {
      setJobsLoading(false);
      if (!silent) setRefreshingJobs(false);
    }
  }, []);

  useEffect(() => {
    void refreshJobs();
    const timer = window.setInterval(() => void refreshJobs(true), 4000);
    return () => window.clearInterval(timer);
  }, [refreshJobs]);

  const loadTimeline = useCallback(async (job: JobDetail) => {
    const token = ++timelineTokenRef.current;
    setTimelineLoading(true);
    setTimelineError(null);
    try {
      const data = await getTimeline(job.media_base);
      if (token !== timelineTokenRef.current) return;
      setTimeline(data);
      setActiveTime(0);
    } catch (err) {
      if (token !== timelineTokenRef.current) return;
      setTimeline(null);
      setTimelineError(err instanceof Error ? err.message : String(err));
    } finally {
      if (token === timelineTokenRef.current) setTimelineLoading(false);
    }
  }, []);

  // 选中任务：拉详情；排队 / 处理中时继续轮询，完成后自动载入时间轴
  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      setTimeline(null);
      return;
    }
    let cancelled = false;
    let timer = 0;
    setDetail(null);
    setDetailError(null);
    setTimeline(null);
    setTimelineError(null);
    setTimelineLoading(false);
    setActiveTime(0);

    const load = async () => {
      try {
        const job = await getJob(selectedId);
        if (cancelled) return;
        setDetail(job);
        setDetailError(null);
        if (job.status === "ready") {
          void loadTimeline(job);
        } else if (job.status === "queued" || job.status === "processing") {
          timer = window.setTimeout(load, 1500);
        }
      } catch (err) {
        if (cancelled) return;
        setDetail(null);
        setDetailError(
          err instanceof Error ? err.message : "无法读取任务详情，请稍后重试。",
        );
      }
    };
    void load();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      timelineTokenRef.current += 1;
    };
  }, [selectedId, detailNonce, loadTimeline]);

  // 重试时沿用当前任务已记录的视觉 / 语音配置，避免悄悄换配置
  useEffect(() => {
    if (!detail) return;
    setOptions((prev) => {
      const next: AnalyzeOptions = {
        ...prev,
        fast: detail.fast ?? prev.fast,
        open: detail.open_vocab ?? prev.open,
        weights: detail.weights
          ? detail.weights.includes("objv1")
            ? "o365"
            : "coco"
          : prev.weights,
        asr: detail.asr_kind ?? prev.asr,
      };
      return next.fast === prev.fast &&
        next.open === prev.open &&
        next.weights === prev.weights &&
        next.asr === prev.asr
        ? prev
        : next;
    });
  }, [detail]);

  const handleSelectFile = useCallback(async (file: File) => {
    const lower = file.name.toLowerCase();
    const ext = lower.slice(lower.lastIndexOf("."));
    if (!ALLOWED_EXT.has(ext)) {
      toast.error("不支持的视频格式", {
        description: "支持 MP4 / MOV / MKV / AVI / WEBM 等常见格式。",
      });
      return;
    }
    if (file.size > MAX_UPLOAD) {
      toast.error("文件超过上限", {
        description: `当前文件 ${formatBytes(file.size)}，单个视频上限为 2 GiB。`,
      });
      return;
    }
    setPending({ file, meta: null });
    const meta = await readVideoMeta(file);
    setPending((current) => (current && current.file === file ? { ...current, meta } : current));
  }, []);

  const uploadWithFile = useCallback(
    async (file: File, decide?: UploadDecision) => {
      setDuplicate(null);
      setUploading({ progress: 0, name: file.name });
      try {
        const job = await uploadJob(file, {
          ...options,
          decide,
          onProgress: (progress) => setUploading({ progress, name: file.name }),
        });
        setUploading(null);
        setPending(null);
        setDuplicate(null);
        toast.success("已创建分析任务", {
          description: "上传完成后会自动转码、识别并入库。",
        });
        await refreshJobs(true);
        setSelectedId(job.id);
        setDetailNonce((value) => value + 1);
      } catch (err) {
        setUploading(null);
        if (err instanceof ApiError && err.status === 409) {
          const body = err.body as DuplicateBody | undefined;
          if (body?.same_video) {
            setDuplicate({ file, reason: body.reason, candidates: body.candidates ?? [] });
            return;
          }
        }
        toast.error("上传失败", {
          description: err instanceof Error ? err.message : String(err),
        });
      }
    },
    [options, refreshJobs],
  );

  const handleRetry = useCallback(async () => {
    if (!detail || detail.builtin) return;
    try {
      const result = await retryJob(detail.id, options);
      toast.success("已重新排队", { description: `第 ${result.retry_count} 次执行` });
      setDetailNonce((value) => value + 1);
      await refreshJobs(true);
    } catch (err) {
      toast.error("重新执行失败", {
        description: err instanceof Error ? err.message : String(err),
      });
    }
  }, [detail, options, refreshJobs]);

  const handleCancel = useCallback(async () => {
    if (!detail) return;
    try {
      await cancelJob(detail.id);
      toast.info("已请求取消", { description: "正在运行的处理会被终止。" });
      setDetailNonce((value) => value + 1);
      await refreshJobs(true);
    } catch (err) {
      toast.error("取消失败", {
        description: err instanceof Error ? err.message : String(err),
      });
    }
  }, [detail, refreshJobs]);

  const handleRestore = useCallback(async () => {
    if (!detail) return;
    try {
      await restoreJob(detail.id);
      toast.success("已取消取代标记", { description: "这份记忆重新参与检索。" });
      setDetailNonce((value) => value + 1);
      await refreshJobs(true);
    } catch (err) {
      toast.error("恢复失败", {
        description: err instanceof Error ? err.message : String(err),
      });
    }
  }, [detail, refreshJobs]);

  const handleDelete = useCallback(async () => {
    if (!detail || detail.builtin) return;
    setDeleting(true);
    try {
      const result = await deleteJob(detail.id);
      setDeleteOpen(false);
      if (result.ok === false) {
        toast.error("部分删除失败", {
          description: (result.problems ?? []).join("；") || "存在未清理的数据。",
        });
      } else {
        const parts: string[] = [];
        if (result.memory?.events) parts.push(`记忆 ${result.memory.events} 事件`);
        if (result.cos_objects) parts.push(`云端 ${result.cos_objects} 张帧图`);
        toast.success("任务已删除", { description: parts.join("，") || undefined });
      }
      setSelectedId(null);
      setDetailNonce((value) => value + 1);
      await refreshJobs(true);
    } catch (err) {
      toast.error("删除失败", {
        description: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setDeleting(false);
    }
  }, [detail, refreshJobs]);

  const openLog = useCallback(async () => {
    if (!detail) return;
    setLogOpen(true);
    setLogLoading(true);
    setLogLines([]);
    try {
      const result = await getJobLog(detail.id);
      setLogLines(result.lines ?? []);
    } catch (err) {
      setLogLines([`读取日志失败：${err instanceof Error ? err.message : String(err)}`]);
    } finally {
      setLogLoading(false);
    }
  }, [detail]);

  const handleToggleQueue = useCallback(async () => {
    try {
      const info = queue?.paused ? await resumeQueue() : await pauseQueue();
      setQueue((prev) => ({ ...(prev ?? {}), ...info }));
      toast.info(info.paused ? "已暂停排队" : "已恢复排队", {
        description: info.paused ? "正在运行的任务会继续，新任务不再启动。" : undefined,
      });
      await refreshJobs(true);
    } catch (err) {
      toast.error("操作失败", {
        description: err instanceof Error ? err.message : String(err),
      });
    }
  }, [queue?.paused, refreshJobs]);

  const handleSeek = useCallback((seconds: number) => {
    stageRef.current?.seek(seconds);
  }, []);

  const ready = detail?.status === "ready";

  const uploadPanel = (
    <UploadPanel
      pending={pending}
      options={options}
      onOptionsChange={(patch) => setOptions((prev) => ({ ...prev, ...patch }))}
      onPick={() => fileInputRef.current?.click()}
      onFile={(file) => void handleSelectFile(file)}
      onClear={() => setPending(null)}
      onUpload={() => pending && void uploadWithFile(pending.file)}
      uploading={uploading}
      disabled={Boolean(uploading)}
    />
  );

  return (
    <div className="space-y-8">
      <PageHeader
        title="视频分析"
        description="上传生活视频，系统会转码、识别语音与视觉，并把事件写入长期记忆。"
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => void refreshJobs()} loading={refreshingJobs}>
              <RefreshCw size={14} />
              刷新
            </Button>
            <Button onClick={() => fileInputRef.current?.click()} disabled={Boolean(uploading)}>
              <Upload size={16} />
              上传视频
            </Button>
          </>
        }
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="video/*,.mp4,.mov,.m4v,.mkv,.avi,.webm,.ts,.mpg,.mpeg,.3gp"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void handleSelectFile(file);
        }}
      />

      {jobsLoading ? (
        <Card>
          <LoadingState label="正在连接分析服务…" />
        </Card>
      ) : jobsError ? (
        <Card>
          <ErrorState
            title="无法连接分析服务"
            description={jobsError}
            onRetry={() => void refreshJobs()}
          />
        </Card>
      ) : jobs.length === 0 ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
          {uploadPanel}
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
                <Sparkles size={14} strokeWidth={1.8} />
              </span>
              <h2 className="text-body font-semibold tracking-[var(--tracking-tight)]">分析流程</h2>
            </div>
            <ol className="mt-4 space-y-3">
              {PIPELINE.map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-muted)] text-label tabular-nums text-[var(--color-muted-foreground)]">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-caption font-medium">{step.title}</p>
                    <p className="mt-0.5 text-label leading-5 text-[var(--color-muted-foreground)]">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-4 flex items-center gap-1.5 border-t border-[var(--color-border)] pt-3 text-label text-[var(--color-muted-foreground)]">
              <ScanEye size={12} />
              语音服务：{asrService || "尚未连接"} · 视觉识别在本机运行
            </p>
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-5">
            {detail ? (
              <>
                <JobStatusPanel
                  job={detail}
                  queue={queue}
                  onCancel={() => void handleCancel()}
                  onRetry={() => void handleRetry()}
                  onShowLog={() => void openLog()}
                  onDelete={() => setDeleteOpen(true)}
                  onRestore={() => void handleRestore()}
                />

                {ready ? (
                  timelineLoading ? (
                    <Card>
                      <LoadingState label="正在载入分析结果…" />
                    </Card>
                  ) : timelineError ? (
                    <Card>
                      <ErrorState
                        title="分析结果载入失败"
                        description={timelineError}
                        onRetry={() => detail && void loadTimeline(detail)}
                      />
                    </Card>
                  ) : timeline ? (
                    <>
                      <VideoStage
                        ref={stageRef}
                        timeline={timeline}
                        mediaBase={detail.media_base}
                        onTimeChange={setActiveTime}
                      />
                      <ResultsPanel
                        timeline={timeline}
                        job={detail}
                        activeTime={activeTime}
                        onSeek={handleSeek}
                      />
                    </>
                  ) : null
                ) : (
                  <Card className="flex min-h-[280px] flex-col items-center justify-center gap-2 p-8 text-center">
                    <span className="mb-1 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--color-brand-border)] bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
                      <Film size={22} strokeWidth={1.6} />
                    </span>
                    <p className="text-body font-medium">
                      {detail.status === "failed"
                        ? "分析未完成"
                        : detail.status === "cancelled"
                          ? "任务已取消"
                          : "正在处理这段视频"}
                    </p>
                    <p className="max-w-md text-caption leading-6 text-[var(--color-muted-foreground)]">
                      {detail.status === "failed"
                        ? "查看上方错误与日志，调整上传选项后重新执行。"
                        : detail.status === "cancelled"
                          ? "源文件仍然保留，可以点上方「重新执行」。"
                          : "转码、语音识别与视觉识别完成后，视频预览和识别结果会自动出现在这里。"}
                    </p>
                    {detail.status !== "failed" && detail.status !== "cancelled" && (
                      <Badge variant="secondary">当前进度 {detail.progress ?? 0}%</Badge>
                    )}
                  </Card>
                )}
              </>
            ) : detailError ? (
              <Card>
                <ErrorState
                  title="无法读取任务详情"
                  description={detailError}
                  onRetry={() => setDetailNonce((value) => value + 1)}
                />
              </Card>
            ) : (
              <Card>
                <LoadingState label="正在读取任务详情…" />
              </Card>
            )}
          </div>

          <aside className="space-y-5">
            {uploadPanel}
            <RecentJobsCard
              jobs={jobs}
              selectedId={selectedId}
              queue={queue}
              onSelect={(id) => setSelectedId(id)}
              onToggleQueue={() => void handleToggleQueue()}
              onRefresh={() => void refreshJobs()}
              refreshing={refreshingJobs}
            />
            <MemoryComposer
              currentJobId={detail?.id}
              currentVideoName={timeline?.meta.video || detail?.name}
              onSeek={handleSeek}
              disabled={!ready}
            />
          </aside>
        </div>
      )}

      {/* 同源视频上传：覆盖 / 保留两份 / 取消 */}
      <DialogRoot
        open={Boolean(duplicate)}
        onOpenChange={(open) => {
          if (!open) setDuplicate(null);
        }}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>这个视频已经处理过</DialogTitle>
            <DialogDescription>
              检测到库里已有同源视频（依据：
              {duplicate?.reason === "md5" ? "内容完全一致" : "时长与画幅一致"}）。
              请选择怎么处理这次上传。
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <div className="rounded-lg border border-[var(--color-brand-border)] bg-[var(--color-brand-soft)]/50 px-3 py-2 text-caption">
              <span className="font-medium">这次上传的</span>
              <span className="ml-1.5 text-label text-[var(--color-muted-foreground)]">
                待处理，覆盖度跑完才知道
              </span>
            </div>
            {(duplicate?.candidates ?? []).map((candidate) => (
              <div
                key={candidate.id}
                className="rounded-lg border border-[var(--color-border)] px-3 py-2 text-caption"
              >
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-medium">{candidate.id}</span>
                  <span className="text-label text-[var(--color-muted-foreground)]">
                    {candidate.created_at?.replace("T", " ") || ""} · {candidate.status || ""}
                  </span>
                </div>
                <p className="mt-1 text-label text-[var(--color-muted-foreground)]">
                  {candidate.label || ""}
                  {candidate.coverage
                    ? ` · 语音 ${candidate.coverage.speech ?? 0} / 人物 ${candidate.coverage.persons ?? 0} / 物品类 ${candidate.coverage.objects ?? 0} / 图 ${candidate.coverage.images ?? 0}`
                    : ""}
                </p>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDuplicate(null)}>
              取消
            </Button>
            <Button
              variant="secondary"
              onClick={() => duplicate && void uploadWithFile(duplicate.file, "keep")}
            >
              保留两份
            </Button>
            <Button
              variant="destructive"
              onClick={() => duplicate && void uploadWithFile(duplicate.file, "supersede")}
            >
              覆盖旧任务
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogRoot>

      {/* 日志 */}
      <DialogRoot open={logOpen} onOpenChange={setLogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>分析日志</DialogTitle>
            <DialogDescription>{detail?.name || detail?.id}</DialogDescription>
          </DialogHeader>
          {logLoading ? (
            <LoadingState compact label="正在读取日志…" />
          ) : (
            <pre className="max-h-[55vh] overflow-auto whitespace-pre-wrap break-all rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3 font-mono text-label leading-5 text-[var(--color-muted-foreground)]">
              {logLines.length ? logLines.join("\n") : "（暂无日志）"}
            </pre>
          )}
        </DialogContent>
      </DialogRoot>

      {/* 删除确认 */}
      <DialogRoot open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>删除任务「{detail?.name || detail?.id}」？</DialogTitle>
            <DialogDescription>
              会一并删除该任务的源视频与全部产物、记忆库中的事件与图片，以及云端帧图。此操作不可恢复。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)} disabled={deleting}>
              取消
            </Button>
            <Button variant="destructive" onClick={() => void handleDelete()} loading={deleting}>
              删除任务
            </Button>
          </DialogFooter>
        </DialogContent>
      </DialogRoot>
    </div>
  );
}
