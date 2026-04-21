"use client";

import React from "react";
import { useWorkspaceStore } from "@/stores/workspace-store";
import { FileIcon, FolderIcon } from "lucide-react";

interface FileNode {
  path: string;
  type: "file" | "directory";
  children?: FileNode[];
}

export function FileExplorer({ projectId }: { projectId: string }) {
  const { files, selectedFile, setSelectedFile } = useWorkspaceStore();

  const buildTree = (paths: string[]): FileNode[] => {
    const root: FileNode[] = [];
    const map = new Map<string, FileNode>();

    for (const path of paths.sort()) {
      const parts = path.split("/");
      let current = root;

      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        const currentPath = parts.slice(0, i + 1).join("/");

        let node = map.get(currentPath);
        if (!node) {
          node = {
            path: currentPath,
            type: i === parts.length - 1 ? "file" : "directory",
            children: i === parts.length - 1 ? undefined : [],
          };
          map.set(currentPath, node);
          current.push(node);
        }
        if (node.children) current = node.children;
      }
    }
    return root;
  };

  const tree = buildTree(files.map((f) => f.path));

  const renderNode = (node: FileNode, depth: number = 0) => (
    <div key={node.path} style={{ paddingLeft: `${depth * 12}px` }}>
      <button
        className={`flex items-center gap-2 w-full p-1.5 rounded text-sm hover:bg-muted transition-colors ${selectedFile?.path === node.path ? "bg-secondary" : ""}`}
        onClick={() => node.type === "file" && setSelectedFile(node.path)}
      >
        {node.type === "directory" ? (
          <FolderIcon className="h-4 w-4 text-blue-400 shrink-0" />
        ) : (
          <FileIcon className="h-4 w-4 text-muted-foreground shrink-0" />
        )}
        <span className="truncate">{node.path.split("/").pop()}</span>
      </button>
      {node.children?.map((child) => renderNode(child, depth + 1))}
    </div>
  );

  return (
    <div className="w-64 border-r border-border bg-card overflow-y-auto">
      <div className="p-3 border-b border-border">
        <h3 className="text-sm font-semibold">Files</h3>
      </div>
      <div className="p-2">{tree.map((node) => renderNode(node))}</div>
    </div>
  );
}
