"use client";

import { create } from "zustand";
import { PreviewSession } from "@builder/shared-types";

interface PreviewState {
  session: PreviewSession | null;
  isLoading: boolean;
  viewport: "desktop" | "mobile";
  refresh: (projectId: string) => Promise<void>;
  setViewport: (viewport: "desktop" | "mobile") => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export const usePreviewStore = create<PreviewState>((set) => ({
  session: null,
  isLoading: false,
  viewport: "desktop",
  refresh: async (projectId) => {
    set({ isLoading: true });
    try {
      const token = localStorage.getItem("auth-storage");
      const parsed = token ? JSON.parse(token) : null;
      const res = await fetch(`${API_URL}/preview/start`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${parsed?.state?.token}`,
        },
        body: JSON.stringify({ projectId }),
      });
      const data = await res.json();
      if (res.ok) set({ session: data.session });
    } finally {
      set({ isLoading: false });
    }
  },
  setViewport: (viewport) => set({ viewport }),
}));
