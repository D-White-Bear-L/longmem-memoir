import { apiFetch } from "./client";
import type { MemoryQueryResult } from "./types";

/** 记忆问答：真实调用 8765 的 /api/memory/query（检索已入库的记忆）。 */
export function queryMemory(question: string, k = 8): Promise<MemoryQueryResult> {
  const params = new URLSearchParams({
    q: question,
    k: String(k),
    mode: "gallery",
  });
  return apiFetch<MemoryQueryResult>(`/api/memory/query?${params}`, {
    timeoutMs: 60_000,
  });
}
