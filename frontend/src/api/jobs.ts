import { apiFetch } from "./client";
import type { JobBrief } from "./types";

export function listJobs(): Promise<JobBrief[]> {
  return apiFetch<JobBrief[]>("/api/jobs");
}

export function uploadJob(file: File, fast = true, open = false): Promise<JobBrief> {
  const form = new FormData();
  form.append("file", file);
  const params = new URLSearchParams({ fast: fast ? "1" : "0", open: open ? "1" : "0" });
  return apiFetch<JobBrief>(`/api/jobs?${params}`, {
    method: "POST",
    body: form,
    timeoutMs: 120_000,
  });
}