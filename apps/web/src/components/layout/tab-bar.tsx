"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface Tab {
  id: string;
  label: string;
  type: string;
}

export function TabBar({ 
  tabs, 
  activeId, 
  onSelect, 
  onClose 
}: { 
  tabs: Tab[]; 
  activeId?: string; 
  onSelect: (id: string) => void; 
  onClose: (id: string) => void;
}) {
  if (tabs.length === 0) return null;

  return (
    <div className="flex h-9 items-center border-b border-border bg-muted/50 px-1 overflow-x-auto">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onSelect(tab.id)}
          className={cn(
            "group flex items-center gap-2 rounded-t-md px-3 py-1.5 text-sm transition-colors",
            activeId === tab.id
              ? "bg-background text-foreground border-t border-x border-border"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <span className="truncate max-w-[120px]">{tab.label}</span>
          <X
            className="h-3 w-3 opacity-0 group-hover:opacity-100 hover:text-destructive"
            onClick={(e) => {
              e.stopPropagation();
              onClose(tab.id);
            }}
          />
        </button>
      ))}
    </div>
  );
}
