"use client";

import { useEffect } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { DesktopRuntimePanel } from "@/components/desktop/desktop-runtime-panel";
import { useAuthStore } from "@/stores/auth-store";
import { useDesktopStore } from "@/stores/desktop-store";

export default function DesktopPage() {
  const { token } = useAuthStore();
  const { fetchNodes } = useDesktopStore();

  useEffect(() => {
    if (token) fetchNodes(token);
  }, [token]);

  return (
    <DashboardLayout>
      <div className="h-full overflow-auto">
        <DesktopRuntimePanel />
      </div>
    </DashboardLayout>
  );
}
