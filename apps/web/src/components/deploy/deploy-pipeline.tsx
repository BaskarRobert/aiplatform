"use client";

import React from "react";
import { useDeployStore } from "@/stores/deploy-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { GitBranch, Globe, Server, ExternalLink } from "lucide-react";

const TARGETS = [
  { id: "vercel", name: "Vercel", icon: Globe },
  { id: "netlify", name: "Netlify", icon: Globe },
  { id: "firebase", name: "Firebase", icon: Server },
  { id: "docker", name: "Docker", icon: Server },
  { id: "desktop_local", name: "Desktop Local", icon: Server },
] as const;

export function DeployPipeline({ projectId }: { projectId: string }) {
  const { configs, runs, selectedTarget, setTarget } = useDeployStore();

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold">Deploy</h2>
        <p className="text-muted-foreground">Deploy your project to cloud or local runtime.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {TARGETS.map((target) => (
          <Card
            key={target.id}
            className={`cursor-pointer transition-colors ${selectedTarget === target.id ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground"}`}
            onClick={() => setTarget(target.id)}
          >
            <CardContent className="p-4 flex flex-col items-center gap-2">
              <target.icon className="h-8 w-8 text-muted-foreground" />
              <span className="font-medium text-sm">{target.name}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-4">
        <Button disabled={!selectedTarget}>
          Deploy to {selectedTarget ? TARGETS.find((t) => t.id === selectedTarget)?.name : "..."}
        </Button>
        <Button variant="outline">Configure Build</Button>
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold">Recent Deployments</h3>
        {runs.length === 0 ? (
          <Card className="p-8 text-center border-border">
            <p className="text-muted-foreground">No deployments yet.</p>
          </Card>
        ) : (
          runs.map((run) => (
            <Card key={run.id} className="border-border">
              <CardHeader className="p-4 pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <GitBranch className="h-4 w-4" />
                    <span className="font-mono text-sm">{run.version}</span>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded ${run.status === "success" ? "bg-green-500/20 text-green-400" : run.status === "failed" ? "bg-red-500/20 text-red-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                    {run.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                {run.url && (
                  <a href={run.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex items-center gap-1">
                    {run.url} <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
