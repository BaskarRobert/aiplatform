"use client";

import React, { useState } from "react";
import { useBuilderStore } from "@/stores/builder-store";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Sparkles, Wand2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const SUGGESTIONS = [
  "Create a mobile-first SaaS platform with auth, dashboard, analytics, billing, and project workspace",
  "E-commerce site with product catalog, cart, and Stripe checkout",
  "Personal portfolio with blog, dark mode, and contact form",
  "Real-time chat application with WebSocket and file sharing",
];

export function PromptBuilderInput() {
  const [prompt, setPrompt] = useState("");
  const { generateBlueprint, isGenerating, currentBlueprint } = useBuilderStore();
  const [projectId, setProjectId] = useState("demo-project");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;
    await generateBlueprint(prompt, projectId);
  };

  return (
    <div className="max-w-3xl mx-auto w-full p-6 space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold">What do you want to build?</h2>
        <p className="text-muted-foreground">Describe your idea in natural language and AI will generate the project.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe what you want to build..."
            className="min-h-[140px] text-lg resize-none pr-14 bg-card border-border"
          />
          <Button
            type="submit"
            size="icon"
            className="absolute bottom-3 right-3 h-10 w-10"
            disabled={isGenerating}
          >
            {isGenerating ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setPrompt(suggestion)}
              className="text-xs bg-secondary hover:bg-secondary/80 px-3 py-1.5 rounded-full transition-colors"
            >
              {suggestion.slice(0, 50)}...
            </button>
          ))}
        </div>
      </form>

      {currentBlueprint && (
        <Card className="border-border">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Wand2 className="h-5 w-5 text-primary" />
              <h3 className="text-xl font-bold">{currentBlueprint.name}</h3>
            </div>
            <p className="text-muted-foreground">{currentBlueprint.description}</p>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-muted rounded-md">
                <p className="text-xs text-muted-foreground mb-1">Frontend</p>
                <div className="flex flex-wrap gap-1">
                  {currentBlueprint.inferredTechStack.frontend.map((f) => (
                    <span key={f} className="text-xs bg-background px-2 py-0.5 rounded border">{f}</span>
                  ))}
                </div>
              </div>
              <div className="p-3 bg-muted rounded-md">
                <p className="text-xs text-muted-foreground mb-1">Backend</p>
                <div className="flex flex-wrap gap-1">
                  {currentBlueprint.inferredTechStack.backend.map((b) => (
                    <span key={b} className="text-xs bg-background px-2 py-0.5 rounded border">{b}</span>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Pages</p>
              <div className="space-y-1">
                {currentBlueprint.pages.map((page) => (
                  <div key={page.id} className="flex items-center justify-between p-2 bg-muted rounded text-sm">
                    <span>{page.name}</span>
                    <span className="text-xs text-muted-foreground font-mono">{page.route}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Features</p>
              <div className="space-y-1">
                {currentBlueprint.featureModules.map((feature) => (
                  <div key={feature.id} className="flex items-center justify-between p-2 bg-muted rounded text-sm">
                    <span>{feature.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded ${feature.estimatedComplexity === "high" ? "bg-red-500/20 text-red-400" : feature.estimatedComplexity === "medium" ? "bg-yellow-500/20 text-yellow-400" : "bg-green-500/20 text-green-400"}`}>
                      {feature.estimatedComplexity}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
