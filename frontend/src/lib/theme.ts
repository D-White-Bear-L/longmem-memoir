/**
 * 主题工具：html[data-theme] = "light" | "dark"。
 * 用户选择持久化到 localStorage；未选择时跟随系统。
 *
 * 使用模块级 store + useSyncExternalStore，
 * 保证同一页面多个主题入口（展开/折叠侧边栏）状态一致。
 */

import { useSyncExternalStore } from "react";

export type ThemeMode = "light" | "dark" | "system";

const STORAGE_KEY = "memoir.theme";

let currentMode: ThemeMode | null = null;
const listeners = new Set<() => void>();

export function getStoredTheme(): ThemeMode {
  if (typeof localStorage === "undefined") return "system";
  const v = localStorage.getItem(STORAGE_KEY);
  return v === "light" || v === "dark" || v === "system" ? v : "system";
}

export function applyTheme(mode: ThemeMode): void {
  const dark =
    mode === "dark" ||
    (mode === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

export function getThemeMode(): ThemeMode {
  if (currentMode === null) currentMode = getStoredTheme();
  return currentMode;
}

function notify(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setTheme(mode: ThemeMode): void {
  currentMode = mode;
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    /* 隐私模式下写入失败不影响当次切换 */
  }
  applyTheme(mode);
  notify();
}

/** 初始化：在 main.tsx 入口尽早调用，避免首屏闪烁。 */
export function initTheme(): ThemeMode {
  const mode = getStoredTheme();
  currentMode = mode;
  applyTheme(mode);
  return mode;
}

/** 监听系统主题变化（仅在 system 模式下生效）。 */
export function watchSystemTheme(): void {
  if (typeof window === "undefined") return;
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (getStoredTheme() === "system") {
      applyTheme("system");
      notify();
    }
  });
}

/** React hook：读取当前主题模式，并在切换时自动更新。 */
export function useThemeMode(): ThemeMode {
  return useSyncExternalStore(subscribeTheme, getThemeMode, () => "system");
}
