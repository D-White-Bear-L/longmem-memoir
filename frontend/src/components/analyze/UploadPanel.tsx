import { FileVideo, Upload, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatBytes, formatClock, type VideoMeta } from "@/lib/analyze";
import { cn } from "@/lib/utils";

export interface AnalyzeOptions {
  fast: boolean;
  open: boolean;
  weights: "coco" | "o365";
  asr: string;
}

export interface PendingUpload {
  file: File;
  meta: VideoMeta | null;
}

interface UploadPanelProps {
  pending: PendingUpload | null;
  options: AnalyzeOptions;
  onOptionsChange: (patch: Partial<AnalyzeOptions>) => void;
  onPick: () => void;
  onFile: (file: File) => void;
  onClear: () => void;
  onUpload: () => void;
  uploading: { progress: number; name: string } | null;
  disabled?: boolean;
  className?: string;
}

const ASR_OPTIONS = [
  { value: "auto", label: "自动降级" },
  { value: "volc", label: "火山豆包（API）" },
  { value: "local", label: "自建服务 8899" },
  { value: "openai", label: "内建云端 API" },
  { value: "funasr", label: "本机 FunASR" },
  { value: "off", label: "仅视觉（关语音）" },
];

export function UploadPanel({
  pending,
  options,
  onOptionsChange,
  onPick,
  onFile,
  onClear,
  onUpload,
  uploading,
  disabled = false,
  className,
}: UploadPanelProps) {
  const busy = Boolean(uploading);
  return (
    <Card className={cn("p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-body font-semibold tracking-[var(--tracking-tight)]">上传新视频</h2>
          <p className="mt-1 text-caption leading-5 text-[var(--color-muted-foreground)]">
            上传后自动转码、语音识别与视觉识别，完成后自动入库。
          </p>
        </div>
        <Badge variant="outline">真实接口</Badge>
      </div>

      {!pending ? (
        <div
          role="button"
          tabIndex={0}
          onClick={onPick}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onPick();
            }
          }}
          onDragOver={(event) => {
            event.preventDefault();
            event.currentTarget.dataset.hover = "true";
          }}
          onDragLeave={(event) => {
            delete event.currentTarget.dataset.hover;
          }}
          onDrop={(event) => {
            event.preventDefault();
            delete event.currentTarget.dataset.hover;
            const file = event.dataTransfer.files?.[0];
            if (file) onFile(file);
          }}
          className={cn(
            "group mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--color-border)] px-4 py-8 text-center transition-colors",
            "hover:border-[var(--color-brand-border)] hover:bg-[var(--color-muted)]/40",
            "data-[hover=true]:border-[var(--color-brand)] data-[hover=true]:bg-[var(--color-brand-soft)]",
            disabled && "pointer-events-none opacity-50",
          )}
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-brand-border)] bg-[var(--color-brand-soft)] text-[var(--color-brand)] transition-transform group-hover:-translate-y-0.5">
            <Upload size={18} strokeWidth={1.8} />
          </span>
          <span className="text-sm font-medium">拖入视频，或点击选择</span>
          <span className="text-label leading-5 text-[var(--color-muted-foreground)]">
            MP4 / MOV / MKV / AVI / WEBM · 单文件 ≤ 2 GiB
          </span>
        </div>
      ) : (
        <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-muted)]/40 p-3">
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-brand-soft)] text-[var(--color-brand)]">
              <FileVideo size={16} strokeWidth={1.8} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium" title={pending.file.name}>
                {pending.file.name}
              </p>
              <p className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5 text-label text-[var(--color-muted-foreground)]">
                <span>{formatBytes(pending.file.size)}</span>
                <span>·</span>
                <span>{pending.meta?.duration != null ? formatClock(pending.meta.duration) : "时长读取中…"}</span>
                {pending.meta?.width && pending.meta?.height && (
                  <>
                    <span>·</span>
                    <span>
                      {pending.meta.width}×{pending.meta.height}
                    </span>
                  </>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={onClear}
              disabled={busy}
              aria-label="移除文件"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-card)] hover:text-[var(--color-foreground)] disabled:pointer-events-none disabled:opacity-40"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}

      <div className="mt-4 space-y-2.5">
        <label className="flex items-center justify-between gap-2 text-caption text-[var(--color-muted-foreground)]">
          <span>视觉模型</span>
          <select
            value={options.weights}
            onChange={(event) =>
              onOptionsChange({ weights: event.target.value as AnalyzeOptions["weights"] })
            }
            disabled={busy}
            className="h-7 rounded-md border border-[var(--color-input)] bg-[var(--color-card)] px-2 text-label text-[var(--color-foreground)] outline-none focus:ring-2 focus:ring-[var(--color-ring)]"
          >
            <option value="coco">YOLO26 · COCO 80 类</option>
            <option value="o365">YOLO26 · Objects365 365 类</option>
          </select>
        </label>

        <label className="flex items-center justify-between gap-2 text-caption text-[var(--color-muted-foreground)]">
          <span>语音识别</span>
          <select
            value={options.asr}
            onChange={(event) => onOptionsChange({ asr: event.target.value })}
            disabled={busy}
            className="h-7 max-w-[190px] rounded-md border border-[var(--color-input)] bg-[var(--color-card)] px-2 text-label text-[var(--color-foreground)] outline-none focus:ring-2 focus:ring-[var(--color-ring)]"
          >
            {ASR_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1">
          <label className="inline-flex items-center gap-1.5 text-caption text-[var(--color-muted-foreground)]">
            <input
              type="checkbox"
              checked={options.fast}
              onChange={(event) => onOptionsChange({ fast: event.target.checked })}
              disabled={busy}
              className="accent-[var(--color-brand)]"
            />
            快速视觉
          </label>
          <label className="inline-flex items-center gap-1.5 text-caption text-[var(--color-muted-foreground)]">
            <input
              type="checkbox"
              checked={options.open}
              onChange={(event) => onOptionsChange({ open: event.target.checked })}
              disabled={busy}
              className="accent-[var(--color-brand)]"
            />
            补充日常物品
          </label>
        </div>
      </div>

      {uploading && (
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between text-label text-[var(--color-muted-foreground)]">
            <span className="truncate">正在上传 {uploading.name}</span>
            <span className="tabular-nums">{uploading.progress}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--color-muted)]">
            <div
              className="h-full rounded-full bg-[var(--color-brand)] transition-[width] duration-200"
              style={{ width: `${uploading.progress}%` }}
            />
          </div>
        </div>
      )}

      <Button
        type="button"
        onClick={onUpload}
        disabled={!pending || busy || disabled}
        loading={busy}
        className="mt-4 w-full"
      >
        <Upload size={15} />
        {busy ? "上传中…" : "上传并分析"}
      </Button>
    </Card>
  );
}
