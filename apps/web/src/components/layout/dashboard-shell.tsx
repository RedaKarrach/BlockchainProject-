import { Sidebar } from "@/components/layout/sidebar";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-mist">
      <Sidebar />
      <div className="flex-1 px-6 py-10 lg:px-10">{children}</div>
    </div>
  );
}
