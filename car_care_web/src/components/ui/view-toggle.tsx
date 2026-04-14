"use client";

import { LayoutGrid, List } from "lucide-react";

interface ViewToggleProps {
  view: "grid" | "list";
  onChange: (view: "grid" | "list") => void;
  className?: string;
}

export function ViewToggle({ view, onChange, className = "" }: ViewToggleProps) {
  return (
    <div className={`flex rounded-lg border border-offWhite bg-white p-1 ${className}`}>
      <button
        onClick={() => onChange("grid")}
        className={`rounded-md p-2 transition-colors ${
          view === "grid"
            ? "bg-gold-500 text-white"
            : "text-brown-500 hover:text-brown-700"
        }`}
        aria-label="Grid view"
      >
        <LayoutGrid className="h-4 w-4" />
      </button>
      <button
        onClick={() => onChange("list")}
        className={`rounded-md p-2 transition-colors ${
          view === "list"
            ? "bg-gold-500 text-white"
            : "text-brown-500 hover:text-brown-700"
        }`}
        aria-label="List view"
      >
        <List className="h-4 w-4" />
      </button>
    </div>
  );
}
