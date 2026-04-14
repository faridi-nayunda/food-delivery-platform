"use client";

import { ReactNode } from "react";
import { SearchInput } from "@/components/ui/search-input";
import { FilterChips } from "@/components/ui/filter-chips";

interface FilterOption {
  value: string;
  label: string;
}

interface MapSidebarProps {
  title: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filterOptions?: FilterOption[];
  selectedFilter?: string;
  onFilterChange?: (value: string) => void;
  children: ReactNode;
  resultCount?: number;
}

export function MapSidebar({
  title,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  filterOptions,
  selectedFilter,
  onFilterChange,
  children,
  resultCount,
}: MapSidebarProps) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="border-b border-offWhite p-4">
        <h2 className="font-heading text-lg font-bold text-brown-900">
          {title}
        </h2>
        {resultCount !== undefined && (
          <p className="text-xs text-brown-500">
            {resultCount} matokeo yamepatikana
          </p>
        )}
      </div>

      <div className="space-y-3 border-b border-offWhite p-4">
        <SearchInput
          value={searchValue}
          onChange={onSearchChange}
          placeholder={searchPlaceholder}
        />
        {filterOptions && selectedFilter !== undefined && onFilterChange && (
          <FilterChips
            options={filterOptions}
            selected={selectedFilter}
            onChange={onFilterChange}
          />
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-3">{children}</div>
      </div>
    </div>
  );
}
