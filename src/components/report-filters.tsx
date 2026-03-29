"use client";

import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

const BRANDS = [
  "GAP",
  "Reliance Trends",
  "John Players",
  "Lee Cooper",
  "Performax",
];

interface ReportFiltersProps {
  brand: string;
  dateFrom: string;
  dateTo: string;
  channel: string;
  channels: string[];
  onBrandChange: (v: string) => void;
  onDateFromChange: (v: string) => void;
  onDateToChange: (v: string) => void;
  onChannelChange: (v: string) => void;
  onRefresh: () => void;
  loading?: boolean;
}

export function ReportFilters({
  brand,
  dateFrom,
  dateTo,
  channel,
  channels,
  onBrandChange,
  onDateFromChange,
  onDateToChange,
  onChannelChange,
  onRefresh,
  loading,
}: ReportFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-card p-3">
      <select
        value={brand}
        onChange={(e) => onBrandChange(e.target.value)}
        className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
      >
        <option value="">All Brands</option>
        {BRANDS.map((b) => (
          <option key={b} value={b}>
            {b}
          </option>
        ))}
      </select>

      <div className="flex items-center gap-1.5 text-sm">
        <span className="text-muted-foreground">From</span>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => onDateFromChange(e.target.value)}
          className="rounded-md border border-input bg-background px-2 py-1.5 text-sm"
        />
        <span className="text-muted-foreground">To</span>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => onDateToChange(e.target.value)}
          className="rounded-md border border-input bg-background px-2 py-1.5 text-sm"
        />
      </div>

      <select
        value={channel}
        onChange={(e) => onChannelChange(e.target.value)}
        className="rounded-md border border-input bg-background px-3 py-1.5 text-sm"
      >
        <option value="">All Channels</option>
        {channels.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <Button
        variant="outline"
        size="sm"
        onClick={onRefresh}
        disabled={loading}
      >
        <RefreshCw
          className={`mr-1.5 h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
        />
        Refresh
      </Button>
    </div>
  );
}
