"use client";

import { create } from "zustand";
import { DeploymentRun, DeploymentConfig } from "@builder/shared-types";

interface DeployState {
  configs: DeploymentConfig[];
  runs: DeploymentRun[];
  selectedTarget: string | null;
  fetchConfigs: (projectId: string, token: string) => Promise<void>;
  triggerDeploy: (projectId: string) => Promise<void>;
  setTarget: (target: string) => void;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export const useDeployStore = create<DeployState>((set, get) => ({
  configs: [],
  runs: [],
  selectedTarget: null,
  fetchConfigs: async (projectId, token) => {
    const res = await fetch(`${API_URL}/deploy/configs?projectId=${projectId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    set({ configs: data.configs || [] });
  },
  triggerDeploy: async (projectId) => {
    // Implementation
  },
  setTarget: (target) => set({ selectedTarget: target }),
}));
