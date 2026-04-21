"use client";

import React, { useState } from "react";
import { AIProviderId } from "@builder/shared-types";
import { useAIStore } from "@/stores/ai-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardContent } from "@/components/ui/card";

const PROVIDERS: { id: AIProviderId; name: string; authMethods: string[] }[] = [
  { id: "anthropic", name: "Anthropic / Claude", authMethods: ["api_key", "oauth"] },
  { id: "openai", name: "OpenAI / GPT", authMethods: ["api_key", "oauth"] },
  { id: "google", name: "Google / Gemini", authMethods: ["api_key", "oauth"] },
  { id: "groq", name: "Groq", authMethods: ["api_key"] },
  { id: "deepseek", name: "DeepSeek", authMethods: ["api_key"] },
];

export function AIConnectionPanel() {
  const { connections, addConnection } = useAIStore();
  const [selectedProvider, setSelectedProvider] = useState<AIProviderId | null>(null);
  const [apiKey, setApiKey] = useState("");

  const handleConnect = async () => {
    if (!selectedProvider || !apiKey) return;
    await addConnection({
      providerId: selectedProvider,
      authMethod: "api_key",
      credentials: { apiKey },
    });
    setApiKey("");
    setSelectedProvider(null);
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold mb-2">AI Providers</h2>
        <p className="text-muted-foreground">Connect your AI providers to power the builder.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {PROVIDERS.map((provider) => (
          <Card
            key={provider.id}
            className={`cursor-pointer transition-colors ${selectedProvider === provider.id ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground"}`}
            onClick={() => setSelectedProvider(provider.id)}
          >
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">{provider.name}</h3>
                {connections.some((c: any) => c.providerId === provider.id) && (
                  <span className="text-xs bg-green-500/20 text-green-400 px-2 py-0.5 rounded">Connected</span>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Auth: {provider.authMethods.join(", ")}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedProvider && (
        <div className="space-y-4 max-w-md p-4 border border-border rounded-lg bg-card">
          <h3 className="font-medium">Connect {PROVIDERS.find((p) => p.id === selectedProvider)?.name}</h3>
          <Input
            type="password"
            placeholder="Enter API Key"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
          <Button onClick={handleConnect} disabled={!apiKey}>Connect</Button>
        </div>
      )}
    </div>
  );
}
