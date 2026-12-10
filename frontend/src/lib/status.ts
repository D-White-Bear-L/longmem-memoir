import type { JobStatus } from "@/api/types";

export const JOB_STATUS_META: Record<
  JobStatus,
  { label: string; tone: "default" | "secondary" | "success" | "warning" | "destructive" }
> = {
  pending: { label: "排队中", tone: "secondary" },
  running: { label: "处理中", tone: "default" },
  done: { label: "已完成", tone: "success" },
  failed: { label: "失败", tone: "destructive" },
  cancelled: { label: "已取消", tone: "secondary" },
};

export function jobStatusLabel(status: JobStatus): string {
  return JOB_STATUS_META[status]?.label ?? status;
}
