import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8765",
        changeOrigin: true,
      },
      "/media": {
        target: "http://127.0.0.1:8765",
        changeOrigin: true,
      },
      // 内置示例的媒体文件直接挂在 8765 根路径
      "/timeline.json": {
        target: "http://127.0.0.1:8765",
        changeOrigin: true,
      },
      "/video.mp4": {
        target: "http://127.0.0.1:8765",
        changeOrigin: true,
      },
      "/audio.wav": {
        target: "http://127.0.0.1:8765",
        changeOrigin: true,
      },
    },
  },
});