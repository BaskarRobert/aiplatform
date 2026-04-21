"use client";

import React, { useEffect } from "react";
import { usePreviewStore } from "@/stores/preview-store";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, Smartphone, Monitor } from "lucide-react";

export function PreviewPane({ projectId }: { projectId: string }) {
  const { session, isLoading, refresh, setViewport, viewport } = usePreviewStore();

  useEffect(() => {
    if (projectId) refresh(projectId);
  }, [projectId]);

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center justify-between p-2 border-b border-border bg-card">
        <div className="flex items-center gap-2">
          <div className={`h-2 w-2 rounded-full ${session?.status === "running" ? "bg-green-500" : "bg-yellow-500"}`} />
          <span className="text-xs font-mono text-muted-foreground truncate max-w-[200px]">
            {session?.url || "No preview"}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setViewport("mobile")}>
            <Smartphone className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setViewport("desktop")}>
            <Monitor className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => refresh(projectId)} disabled={isLoading}>
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      <div className="flex-1 relative">
        {isLoading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : session?.url ? (
          <iframe
            src={session.url}
            className={`w-full h-full border-0 ${viewport === "mobile" ? "max-w-[375px] mx-auto" : ""}`}
            sandbox="allow-scripts allow-same-origin allow-forms"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
            Preview not started
          </div>
        )}
      </div>
    </div>
  );
}
