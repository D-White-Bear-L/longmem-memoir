import { API_BASE_URL } from "@/config";
import { apiFetch, ApiError } from "./client";
import type { JobBrief, JobDetail, JobsResponse, Timeline } from "./types";

export { ApiError };

/** 页面只通过这里访问 8765，不在组件里散写 URL / fetch。 */

export function listJobs(): Promise<JobsResponse> {
  return apiFetch<JobsResponse>("/api/jobs");
}

export function getJob(id: string): Promise<JobDetail> {
  return apiFetch<JobDetail>(`/api/jobs/${encodeURIComponent(id)}`);
}

export function getJobLog(id: string): Promise<{ id: string; lines: string[] }> {
  return apiFetch<{ id: string; lines: string[] }>(
    `/api/jobs/${encodeURIComponent(id)}/log`,
    { timeoutMs: 30_000 },
  );
}

export function retryJob(
  id: string,
  options: { fast: boolean; open: boolean; weights: "coco" | "o365"; asr: string },
): Promise<{ id: string; status: string; retry_count: number }> {
  const params = new URLSearchParams({
    fast: options.fast ? "1" : "0",
    open: options.open ? "1" : "0",
    weights: options.weights,
    asr: options.asr,
  });
  return apiFetch<{ id: string; status: string; retry_count: number }>(
    `/api/jobs/${encodeURIComponent(id)}/retry?${params}`,
    { method: "POST", timeoutMs: 30_000 },
  );
}

export function cancelJob(id: string): Promise<{ id: string; status: string }> {
  return apiFetch<{ id: string; status: string }>(
    `/api/jobs/${encodeURIComponent(id)}/cancel`,
    { method: "POST" },
  );
}

export function restoreJob(id: string): Promise<{ id: string; status: string }> {
  return apiFetch<{ id: string; status: string }>(
    `/api/jobs/${encodeURIComponent(id)}/restore`,
    { method: "POST" },
  );
}

export interface DeleteJobResult {
  ok?: boolean;
  memory?: { events?: number; images?: number };
  cos_objects?: number;
  problems?: string[];
}

export function deleteJob(id: string): Promise<DeleteJobResult> {
  return apiFetch<DeleteJobResult>(`/api/jobs/${encodeURIComponent(id)}`, {
    method: "DELETE",
    timeoutMs: 60_000,
  });
}

export function pauseQueue(): Promise<{ paused: boolean; pending: number }> {
  return apiFetch<{ paused: boolean; pending: number }>("/api/queue/pause", {
    method: "POST",
  });
}

export function resumeQueue(): Promise<{ paused: boolean; pending: number }> {
  return apiFetch<{ paused: boolean; pending: number }>("/api/queue/resume", {
    method: "POST",
  });
}

export type UploadDecision = "supersede" | "keep";

export interface UploadOptions {
  fast: boolean;
  open: boolean;
  weights: "coco" | "o365";
  asr: string;
  decide?: UploadDecision;
  onProgress?: (percent: number) => void;
}

/** 上传走 XHR 是为了拿真实进度；fetch 无法给出上传百分比。 */
export function uploadJob(file: File, options: UploadOptions): Promise<JobBrief> {
  const params = new URLSearchParams({
    fast: options.fast ? "1" : "0",
    open: options.open ? "1" : "0",
    weights: options.weights,
    asr: options.asr,
  });
  if (options.decide) params.set("decide", options.decide);

  const form = new FormData();
  form.append("file", file);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE_URL}/api/jobs?${params.toString()}`);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && options.onProgress) {
        options.onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      const body = parseJson(xhr.responseText);
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(body as JobBrief);
        return;
      }
      const message =
        body && typeof body === "object" && "error" in body
          ? String((body as { error: unknown }).error)
          : `HTTP ${xhr.status}`;
      reject(new ApiError(xhr.status, message, body));
    };
    xhr.onerror = () => reject(new ApiError(0, "网络错误，无法连接分析服务"));
    xhr.send(form);
  });
}

/** 媒体地址：开发环境走 Vite 代理（同源），配置了 VITE_API_BASE_URL 时走绝对地址。 */
export function mediaUrl(mediaBase: string | undefined, file: string): string {
  const base = mediaBase && mediaBase.startsWith("/") ? mediaBase : `/${mediaBase ?? ""}`;
  const prefix = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
  const normalized = base.startsWith("/") ? base : `/${base}`;
  return `${prefix}${normalized}${file}`;
}

export function videoUrl(mediaBase: string | undefined): string {
  return mediaUrl(mediaBase, "video.mp4");
}

export async function getTimeline(mediaBase: string | undefined): Promise<Timeline> {
  const res = await fetch(mediaUrl(mediaBase, "timeline.json"), { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`分析结果未就绪（timeline.json HTTP ${res.status}）`);
  }
  const data = (await res.json()) as Timeline;
  if (!data || !data.meta || !data.visual) {
    throw new Error("timeline.json 结构不完整");
  }
  return data;
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
