"use client";

import { create } from "zustand";
import { ProjectBlueprint } from "@builder/shared-types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface BuilderState {
  isGenerating: boolean;
  currentBlueprint: ProjectBlueprint | null;
  generateBlueprint: (prompt: string, projectId: string) => Promise<void>;
}

export const useBuilderStore = create<BuilderState>((set) => ({
  isGenerating: false,
  currentBlueprint: null,
  generateBlueprint: async (prompt, projectId) => {
    set({ isGenerating: true });
    try {
      const token = localStorage.getItem("auth-storage");
      const parsed = token ? JSON.parse(token) : null;
      const res = await fetch(`${API_URL}/builder/blueprint`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${parsed?.state?.token}`,
        },
        body: JSON.stringify({ prompt, projectId }),
      });
      const data = await res.json();
      if (res.ok) set({ currentBlueprint: data.blueprint });
    } finally {
      set({ isGenerating: false });
    }
  },
}));
