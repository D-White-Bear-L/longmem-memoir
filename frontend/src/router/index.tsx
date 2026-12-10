import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import { AppLayout } from "@/components/layout/AppLayout";
import { LoadingState } from "@/components/ui/States";
import AnalyzePage from "@/pages/AnalyzePage";
import MemoryPage from "@/pages/MemoryPage";
import LivePage from "@/pages/LivePage";

// 视觉实验室体积较大，按路由懒加载，避免影响主页面首屏。
const DesignLabPage = lazy(() => import("@/pages/DesignLabPage"));

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/analyze" replace /> },
      { path: "analyze", element: <AnalyzePage /> },
      { path: "memory", element: <MemoryPage /> },
      { path: "live", element: <LivePage /> },
      {
        path: "design-lab",
        element: (
          <Suspense fallback={<LoadingState label="正在加载 DesignLab…" />}>
            <DesignLabPage />
          </Suspense>
        ),
      },
    ],
  },
]);
