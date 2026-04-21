"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { FileExplorer } from "@/components/workspace/file-explorer";
import { PreviewPane } from "@/components/preview/preview-pane";
import { useAuthStore } from "@/stores/auth-store";
import { useWorkspaceStore } from "@/stores/workspace-store";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function WorkspacePage() {
  const { token } = useAuthStore();
  const { projects, fetchProjects, selectedFile } = useWorkspaceStore();
  const [selectedProject, setSelectedProject] = useState<string>("");

  useEffect(() => {
    if (token) fetchProjects(token);
  }, [token]);

  return (
    <DashboardLayout>
      <div className="h-full flex">
        <div className="w-64 border-r border-border flex flex-col">
          <div className="p-3 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold">Projects</h3>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex-1 overflow-auto p-2 space-y-1">
            {projects.map((project) => (
              <button
                key={project.id}
                onClick={() => setSelectedProject(project.id)}
                className={`w-full text-left px-3 py-2 rounded text-sm ${selectedProject === project.id ? "bg-secondary" : "hover:bg-muted"}`}
              >
                {project.name}
              </button>
            ))}
          </div>
        </div>

        {selectedProject && <FileExplorer projectId={selectedProject} />}

        <div className="flex-1 flex flex-col min-w-0">
          {selectedFile ? (
            <div className="flex-1 flex">
              <div className="flex-1 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-mono">{selectedFile.path}</span>
                  <span className="text-xs text-muted-foreground">{selectedFile.language}</span>
                </div>
                <pre className="bg-muted p-4 rounded text-sm overflow-auto h-[calc(100%-2rem)]">
                  <code>{selectedFile.content}</code>
                </pre>
              </div>
              <div className="w-1/2 border-l border-border">
                <PreviewPane projectId={selectedProject} />
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              Select a project and file to start editing
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
