/**
 * 与测试版后端（8765）对齐的最小类型定义。
 * 正式后端就绪后在这里扩展，不在页面里改。
 */

export type JobStatus = "pending" | "running" | "done" | "failed" | "cancelled";

export interface JobBrief {
  id: string;
  status: JobStatus;
  filename?: string;
  created_at?: string;
  retry_count?: number;
}

export interface JobDetail extends JobBrief {
  log?: string;
  timeline?: unknown;
}