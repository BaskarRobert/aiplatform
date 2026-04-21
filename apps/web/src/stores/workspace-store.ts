"use client";

import { create } from "zustand";
import { WorkspaceProject, ProjectFile } from "@builder/shared-types";

interface Tab {
  id: string;
  label: string;
  type: string;
}

interface WorkspaceState {
  projects: WorkspaceProject[];
  files: ProjectFile[];
  selectedFile: ProjectFile | null;
  activeTabs: Tab[];
  activeTabId: string | undefined;
  fetchProjects: (token: string) => Promise<void>;
  fetchFiles: (projectId: string, token: string) => Promise<void>;
  setSelectedFile: (path: string) => void;
  setActiveTab: (id: string) => void;
  closeTab: (id: string) => void;
  addTab: (tab: Tab) => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  projects: [],
  files: [],
  selectedFile: null,
  activeTabs: [],
  activeTabId: undefined,
  fetchProjects: async (token) => {
    const res = await fetch(`${API_URL}/workspace/projects`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    set({ projects: data.projects || [] });
  },
  fetchFiles: async (projectId, token) => {
    const res = await fetch(`${API_URL}/workspace/projects/${projectId}/files`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    set({ files: data.files || [] });
  },
  setSelectedFile: (path) => {
    const file = get().files.find((f) => f.path === path) || null;
    set({ selectedFile: file });
    if (file) {
      const existing = get().activeTabs.find((t) => t.id === file.id);
      if (!existing) {
        get().addTab({ id: file.id, label: file.path.split("/").pop() || file.path, type: "file" });
      }
      set({ activeTabId: file.id });
    }
  },
  setActiveTab: (id) => set({ activeTabId: id }),
  closeTab: (id) => {
    const tabs = get().activeTabs.filter((t) => t.id !== id);
    set({ activeTabs: tabs, activeTabId: tabs.length > 0 ? tabs[tabs.length - 1].id : undefined });
  },
  addTab: (tab) => set((state) => ({ activeTabs: [...state.activeTabs, tab] })),
}));
