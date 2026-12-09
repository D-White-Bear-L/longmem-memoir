/**
 * 全局配置：API 地址等。集中在一处，禁止在页面里散写 URL。
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8765";

export const APP_NAME = "LongMemAgent";