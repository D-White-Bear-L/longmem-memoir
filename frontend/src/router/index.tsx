import { createBrowserRouter, Navigate } from "react-router";
import { AppLayout } from "@/components/layout/AppLayout";
import AnalyzePage from "@/pages/AnalyzePage";
import MemoryPage from "@/pages/MemoryPage";
import LivePage from "@/pages/LivePage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/analyze" replace /> },
      { path: "analyze", element: <AnalyzePage /> },
      { path: "memory", element: <MemoryPage /> },
      { path: "live", element: <LivePage /> },
    ],
  },
]);