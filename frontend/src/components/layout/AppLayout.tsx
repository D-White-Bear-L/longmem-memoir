import { NavLink, Outlet } from "react-router";
import { Video, Brain, Camera } from "lucide-react";

const tabs = [
  { to: "/analyze", label: "视频分析", icon: Video },
  { to: "/memory", label: "记忆检索", icon: Brain },
  { to: "/live", label: "实时", icon: Camera },
];

export function AppLayout() {
  return (
    <div className="flex h-screen">
      <nav className="w-48 border-r border-[var(--color-border)] p-4 flex flex-col gap-1">
        <div className="font-semibold mb-4">LongMemAgent</div>
        {tabs.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-2 rounded px-3 py-2 text-sm ${
                isActive
                  ? "bg-[var(--color-secondary)] font-medium"
                  : "text-[var(--color-muted-foreground)] hover:bg-[var(--color-muted)]"
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>
      <main className="flex-1 overflow-auto p-6">
        <Outlet />
      </main>
    </div>
  );
}