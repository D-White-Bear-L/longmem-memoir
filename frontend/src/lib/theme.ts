/**
 * 主题工具：html[data-theme] = "light" | "dark"。
 * 用户选择持久化到 localStorage；未选择时跟随系统。
 */

export type ThemeMode = "light" | "dark" | "system";

const STORAGE_KEY = "memoir.theme";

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

export function setTheme(mode: ThemeMode): void {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    /* 隐私模式下写入失败不影响当次切换 */
  }
  applyTheme(mode);
}

/** 初始化：在 main.tsx 入口尽早调用，避免首屏闪烁。 */
export function initTheme(): ThemeMode {
  const mode = getStoredTheme();
  applyTheme(mode);
  return mode;
}

/** 监听系统主题变化（仅在 system 模式下生效）。 */
export function watchSystemTheme(): void {
  if (typeof window === "undefined") return;
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", () => {
      if (getStoredTheme() === "system") applyTheme("system");
    });
}
