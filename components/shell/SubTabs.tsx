"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SubTabsProps {
  tabs: { id: string; label: string }[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
}

export function SubTabs({ tabs, activeTab, onChange, className }: SubTabsProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-1 border-b border-border overflow-x-auto scrollbar-hide",
        className
      )}
      role="tablist"
    >
      {tabs.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={activeTab === tab.id}
          onClick={() => onChange(tab.id)}
          className={cn(
            "px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors relative",
            "hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            activeTab === tab.id
              ? "text-foreground"
              : "text-muted-foreground"
          )}
        >
          {tab.label}
          {activeTab === tab.id && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
          )}
        </button>
      ))}
    </div>
  );
}
