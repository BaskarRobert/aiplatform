"use client";

import React from "react";
import { useDesktopStore } from "@/stores/desktop-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Monitor, Play, Square, RefreshCw, Wifi, WifiOff, Download } from "lucide-react";

export function DesktopRuntimePanel() {
  const { node, localState, isConnected } = useDesktopStore();

  if (!node) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <Card className="border-border">
          <CardContent className="p-8 text-center space-y-4">
            <Monitor className="h-12 w-12 text-muted-foreground mx-auto" />
            <h3 className="text-lg font-semibold">No Desktop Node Connected</h3>
            <p className="text-sm text-muted-foreground">
              Install the desktop app to run projects locally with private hosting.
            </p>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              Download Desktop App
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Monitor className="h-6 w-6" />
          <div>
            <h2 className="text-xl font-bold">{node.deviceName}</h2>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {isConnected ? <Wifi className="h-3 w-3 text-green-400" /> : <WifiOff className="h-3 w-3 text-red-400" />}
              {node.platform} &bull; {node.version}
            </div>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs ${node.status === "online" ? "bg-green-500/20 text-green-400" : "bg-muted text-muted-foreground"}`}>
          {node.status}
        </span>
      </div>

      {localState && (
        <Card className="border-border">
          <CardHeader className="p-4 pb-2">
            <h3 className="font-semibold">Local Runtime</h3>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-muted rounded-md">
                <p className="text-xs text-muted-foreground">Status</p>
                <p className="font-medium capitalize">{localState.status}</p>
              </div>
              <div className="p-3 bg-muted rounded-md">
                <p className="text-xs text-muted-foreground">Sync</p>
                <p className="font-medium capitalize">{localState.syncStatus}</p>
              </div>
            </div>

            {localState.portMappings.length > 0 && (
              <div>
                <p className="text-xs text-muted-foreground mb-2">Active Ports</p>
                {localState.portMappings.map((port) => (
                  <div key={port.internalPort} className="flex justify-between text-sm p-2 bg-muted rounded mb-1">
                    <span className="font-mono">{port.internalPort} &rarr; {port.externalPort}</span>
                    <a href={port.url} target="_blank" className="text-primary hover:underline">{port.url}</a>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <Button size="sm" disabled={localState.status === "previewing"}>
                <Play className="h-4 w-4 mr-2" />
                Start Preview
              </Button>
              <Button size="sm" variant="outline" disabled={localState.status === "building"}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Build
              </Button>
              <Button size="sm" variant="destructive">
                <Square className="h-4 w-4 mr-2" />
                Stop
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
