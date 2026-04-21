"use client";

import { create } from "zustand";
import { AIProviderConnection, AIProviderId } from "@builder/shared-types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface AIState {
  connections: AIProviderConnection[];
  isLoading: boolean;
  fetchConnections: (token: string) => Promise<void>;
  addConnection: (data: { providerId: AIProviderId; authMethod: string; credentials: any; config?: any }) => Promise<void>;
  testConnection: (providerId: AIProviderId) => Promise<void>;
}

export const useAIStore = create<AIState>((set, get) => ({
  connections: [],
  isLoading: false,
  fetchConnections: async (token) => {
    const res = await fetch(`${API_URL}/ai/connections`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    set({ connections: data.connections || [] });
  },
  addConnection: async (data) => {
    const token = localStorage.getItem("auth-storage");
    const parsed = token ? JSON.parse(token) : null;
    const res = await fetch(`${API_URL}/ai/connections`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${parsed?.state?.token}`,
      },
      body: JSON.stringify(data),
    });
    if (res.ok) get().fetchConnections(parsed?.state?.token);
  },
  testConnection: async (providerId) => {
    // Implementation
  },
}));
