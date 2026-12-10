import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router";
import { router } from "./router";
import { initTheme, watchSystemTheme } from "./lib/theme";
import "./styles/globals.css";

// 首屏渲染前确定主题，避免浅色闪烁；随后在 system 模式下跟随系统变化。
initTheme();
watchSystemTheme();

const root = document.getElementById("app");
if (!root) throw new Error("#app not found");

createRoot(root).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);