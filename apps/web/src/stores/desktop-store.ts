"use client";

import { create } from "zustand";
import { DesktopNodeRegistration, LocalRuntimeState } from "@builder/shared-types";

interface DesktopState {
  node: DesktopNodeRegistration | null;
  localState: LocalRuntimeState | null;
  isConnected: boolean;
  fetchNodes: (token: string) => Promise<void>;
  startPreview: () => Promise<void>;
  stopPreview: () => Promise<void>;
  startBuild: () => Promise<void>;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export const useDesktopStore = create<DesktopState>((set, get) => ({
  node: null,
  localState: null,
  isConnected: false,
  fetchNodes: async (token) => {
    const res = await fetch(`${API_URL}/desktop/nodes`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    const nodes = data.nodes || [];
    if (nodes.length > 0) {
      set({ node: nodes[0], isConnected: nodes[0].status === "online" });
    }
  },
  startPreview: async () => {
    // Implementation via WebSocket or API
  },
  stopPreview: async () => {
    // Implementation
  },
  startBuild: async () => {
    // Implementation
  },
}));
