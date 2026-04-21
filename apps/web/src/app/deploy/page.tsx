"use client";

import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { DeployPipeline } from "@/components/deploy/deploy-pipeline";

export default function DeployPage() {
  return (
    <DashboardLayout>
      <div className="h-full overflow-auto">
        <DeployPipeline projectId="demo-project" />
      </div>
    </DashboardLayout>
  );
}
