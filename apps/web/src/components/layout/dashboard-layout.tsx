"use client";

import React, { useState } from "react";
import { Sidebar } from "./sidebar";
import { TopBar } from "./top-bar";
import { TabBar } from "./tab-bar";
import { useWorkspaceStore } from "@/stores/workspace-store";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { activeTabs, activeTabId, setActiveTab, closeTab } = useWorkspaceStore();

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />

      <div className="flex flex-col flex-1 min-w-0">
        <TopBar />

        <TabBar 
          tabs={activeTabs} 
          activeId={activeTabId} 
          onSelect={setActiveTab} 
          onClose={closeTab} 
        />

        <main className="flex-1 overflow-hidden relative">
          {children}
        </main>
      </div>
    </div>
  );
}
