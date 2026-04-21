"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { PromptBuilderInput } from "@/components/builder/prompt-builder-input";
import { AIConnectionPanel } from "@/components/ai/ai-connection-panel";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@radix-ui/react-tabs";

export default function BuilderPage() {
  const [activeTab, setActiveTab] = useState("prompt");

  return (
    <DashboardLayout>
      <div className="h-full flex flex-col">
        <div className="border-b border-border px-6 py-4">
          <h1 className="text-2xl font-bold">AI Builder</h1>
          <p className="text-muted-foreground">Describe what you want to build and let AI do the rest.</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <div className="border-b border-border px-6">
            <TabsList className="flex gap-4">
              <TabsTrigger value="prompt" className="px-4 py-2 text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary">
                Prompt Builder
              </TabsTrigger>
              <TabsTrigger value="ai" className="px-4 py-2 text-sm data-[state=active]:border-b-2 data-[state=active]:border-primary">
                AI Connections
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-auto">
            <TabsContent value="prompt" className="h-full">
              <PromptBuilderInput />
            </TabsContent>
            <TabsContent value="ai" className="h-full">
              <AIConnectionPanel />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
