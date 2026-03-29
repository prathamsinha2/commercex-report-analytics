"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RTooltip,
  ResponsiveContainer,
  Legend,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Loader2,
  RefreshCw,
  ShoppingCart,
  IndianRupee,
  TrendingDown,
  Gauge,
  BarChart3,
  PieChartIcon,
  Activity,
  Package,
  ChevronDown,
  Calendar,
  X,
  Check,
} from "lucide-react";
import { ReportKPI } from "@/components/report-kpi";
import { ReportTable } from "@/components/report-table";
import { fetchBCBR, type BCBRData } from "./actions";

// ── Custom Filter Components ──────────────────────────────

function useClickOutside(ref: React.RefObject<HTMLElement | null>, handler: () => void) {
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) handler();
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [ref, handler]);
}

function FilterDropdown({
  label,
  value,
  options,
  onChange,
  icon: Icon,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useClickOutside(ref, () => setOpen(false));

  useEffect(() => {
    if (open && searchRef.current) searchRef.current.focus();
    if (!open) setSearch("");
  }, [open]);

  const selected = options.find((o) => o.value === value);
  const filtered = search
    ? options.filter((o) => o.label.toLowerCase().includes(search.toLowerCase()))
    : options;

  return (
    <div ref={ref} className="relative z-[60]">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm font-medium transition-all ${
          open ? "border-primary/50 ring-2 ring-primary/10" : "border-border/60 hover:border-primary/40 hover:bg-card"
        }`}
      >
        {Icon && <Icon className="h-3.5 w-3.5 text-muted-foreground/60" />}
        <span className="text-muted-foreground/60 text-xs">{label}:</span>
        <span className="font-semibold">{selected?.label || "All"}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground/50 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1.5 min-w-[220px] max-h-[320px] flex flex-col rounded-xl border border-border/50 bg-card shadow-2xl overflow-hidden animate-fade-up">
          {options.length > 5 && (
            <div className="p-2 border-b border-border/30">
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="w-full rounded-lg bg-muted/40 px-3 py-1.5 text-sm outline-none placeholder:text-muted-foreground/40 focus:bg-muted/60 transition-colors"
              />
            </div>
          )}
          <div className="overflow-y-auto p-1">
            <button
              onClick={() => { onChange(""); setOpen(false); }}
              className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-left transition-colors ${
                !value ? "bg-primary/8 text-primary font-semibold" : "hover:bg-muted/50"
              }`}
            >
              <div className="w-4 h-4 flex items-center justify-center">
                {!value && <Check className="h-3.5 w-3.5" />}
              </div>
              <span>All Brands</span>
            </button>
            {filtered.map((opt) => (
              <button
                key={opt.value}
                onClick={() => { onChange(opt.value); setOpen(false); }}
                className={`w-full flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-left transition-colors ${
                  value === opt.value ? "bg-primary/8 text-primary font-semibold" : "hover:bg-muted/50"
                }`}
              >
                <div className="w-4 h-4 flex items-center justify-center">
                  {value === opt.value && <Check className="h-3.5 w-3.5" />}
                </div>
                <span>{opt.label}</span>
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="text-center text-xs text-muted-foreground/50 py-4">No results</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Custom Calendar Picker ──────────────────────────────

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY_NAMES = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function toDateStr(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function displayDate(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return `${d.getDate()} ${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;
}

function CalendarGrid({
  month,
  year,
  selected,
  onSelect,
  onMonthChange,
}: {
  month: number;
  year: number;
  selected: string;
  onSelect: (v: string) => void;
  onMonthChange: (m: number, y: number) => void;
}) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = toDateStr(new Date());

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const prev = () => {
    if (month === 0) onMonthChange(11, year - 1);
    else onMonthChange(month - 1, year);
  };
  const next = () => {
    if (month === 11) onMonthChange(0, year + 1);
    else onMonthChange(month + 1, year);
  };

  return (
    <div className="w-[264px]">
      {/* Month nav */}
      <div className="flex items-center justify-between px-1 mb-2">
        <button onClick={prev} className="h-7 w-7 flex items-center justify-center rounded-md hover:bg-muted/60 transition-colors text-muted-foreground/60 hover:text-foreground">
          <ChevronDown className="h-4 w-4 rotate-90" />
        </button>
        <span className="text-sm font-bold">
          {MONTH_NAMES[month]} {year}
        </span>
        <button onClick={next} className="h-7 w-7 flex items-center justify-center rounded-md hover:bg-muted/60 transition-colors text-muted-foreground/60 hover:text-foreground">
          <ChevronDown className="h-4 w-4 -rotate-90" />
        </button>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 mb-1">
        {DAY_NAMES.map((d) => (
          <div key={d} className="text-center text-[10px] font-bold uppercase tracking-wider text-muted-foreground/40 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((day, i) => {
          if (day === null) return <div key={`e-${i}`} />;
          const dateStr = toDateStr(new Date(year, month, day));
          const isSelected = dateStr === selected;
          const isToday = dateStr === today;

          return (
            <button
              key={day}
              onClick={() => onSelect(dateStr)}
              className={`h-8 w-full rounded-md text-sm font-medium transition-all ${
                isSelected
                  ? "bg-primary text-primary-foreground font-bold shadow-sm"
                  : isToday
                    ? "bg-primary/10 text-primary font-semibold hover:bg-primary/20"
                    : "hover:bg-muted/60 text-foreground/80"
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DatePickerButton({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false));

  const now = value ? new Date(value + "T00:00:00") : new Date();
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [viewYear, setViewYear] = useState(now.getFullYear());

  useEffect(() => {
    if (open && value) {
      const d = new Date(value + "T00:00:00");
      setViewMonth(d.getMonth());
      setViewYear(d.getFullYear());
    }
  }, [open, value]);

  return (
    <div ref={ref} className="relative z-[55]">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm transition-all ${
          open ? "border-primary/50 ring-2 ring-primary/10" : "border-border/60 hover:border-primary/40 hover:bg-card"
        }`}
      >
        <Calendar className="h-3.5 w-3.5 text-muted-foreground/60" />
        <span className="text-muted-foreground/60 text-xs">{label}:</span>
        <span className={`font-medium ${value ? "font-semibold text-foreground" : "text-muted-foreground/50"}`}>
          {value ? displayDate(value) : "Any"}
        </span>
        <ChevronDown className={`h-3.5 w-3.5 text-muted-foreground/50 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1.5 rounded-xl border border-border/50 bg-card shadow-2xl p-3 animate-fade-up">
          <CalendarGrid
            month={viewMonth}
            year={viewYear}
            selected={value}
            onSelect={(v) => { onChange(v); setOpen(false); }}
            onMonthChange={(m, y) => { setViewMonth(m); setViewYear(y); }}
          />
          {/* Quick actions */}
          <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-border/30">
            <button
              onClick={() => { onChange(toDateStr(new Date())); setOpen(false); }}
              className="flex-1 rounded-md bg-muted/40 px-2 py-1.5 text-[11px] font-semibold text-muted-foreground/70 hover:bg-muted/60 transition-colors"
            >
              Today
            </button>
            <button
              onClick={() => {
                const d = new Date();
                d.setDate(d.getDate() - 7);
                onChange(toDateStr(d));
                setOpen(false);
              }}
              className="flex-1 rounded-md bg-muted/40 px-2 py-1.5 text-[11px] font-semibold text-muted-foreground/70 hover:bg-muted/60 transition-colors"
            >
              7 days ago
            </button>
            <button
              onClick={() => {
                const d = new Date();
                d.setDate(d.getDate() - 30);
                onChange(toDateStr(d));
                setOpen(false);
              }}
              className="flex-1 rounded-md bg-muted/40 px-2 py-1.5 text-[11px] font-semibold text-muted-foreground/70 hover:bg-muted/60 transition-colors"
            >
              30 days ago
            </button>
            {value && (
              <button
                onClick={() => { onChange(""); setOpen(false); }}
                className="rounded-md bg-destructive/10 px-2 py-1.5 text-[11px] font-semibold text-destructive hover:bg-destructive/20 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const CHANNEL_COLORS: Record<string, string> = {
  MYNTRA: "#3b82f6",
  NYKAA: "#a855f7",
  FLIPKART: "#eab308",
  TATACLIQ: "#06b6d4",
  COCOBLU: "#22c55e",
  GOFYND: "#f97316",
  AJIO: "#ec4899",
  AMAZON: "#f59e0b",
};

const fallbackColor = "#64748b";

const lakhs = (v: unknown) =>
  `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}L`;

const pct = (v: unknown) => `${(Number(v || 0) * 100).toFixed(1)}%`;

const num = (v: unknown) => Number(v || 0).toLocaleString();

const fmtDate = (d: string) => {
  const dt = new Date(d);
  return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

const fmtCurrency = (v: unknown) =>
  `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

// Custom tooltip component for charts
function ChartTooltip({
  active,
  payload,
  label,
  valuePrefix = "",
  valueSuffix = "",
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
  valuePrefix?: string;
  valueSuffix?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-border/50 bg-card/95 backdrop-blur-xl p-3 shadow-2xl">
      <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/70 mb-2">
        {label}
      </p>
      <div className="space-y-1">
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center justify-between gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="font-medium text-foreground/80">{entry.name}</span>
            </div>
            <span className="font-mono font-semibold tabular-nums">
              {valuePrefix}
              {typeof entry.value === "number" ? entry.value.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : entry.value}
              {valueSuffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Section header component
function SectionHeader({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary/8">
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <div>
        <h3 className="text-sm font-bold tracking-tight">{title}</h3>
        {description && (
          <p className="text-[11px] text-muted-foreground/60">{description}</p>
        )}
      </div>
    </div>
  );
}

const channelColumns = [
  { key: "channel", label: "Channel" },
  { key: "openInventory", label: "Open Inv Exposed", align: "right" as const, format: num },
  { key: "brQty", label: "BR Qty", align: "right" as const, format: num },
  { key: "brRevenue", label: "BR Revenue (₹L)", align: "right" as const, format: lakhs },
  { key: "mdPct", label: "MD%", align: "right" as const, format: pct },
  {
    key: "rosPerDay",
    label: "ROS/Day",
    align: "right" as const,
    format: (v: unknown) => (v === null ? "N/A" : Number(v).toFixed(4)),
  },
  { key: "asp", label: "ASP", align: "right" as const, format: fmtCurrency },
];

export function BCBRClient() {
  const [data, setData] = useState<BCBRData | null>(null);
  const [loading, setLoading] = useState(true);
  const [brand, setBrand] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const result = await fetchBCBR(
      brand || undefined,
      dateFrom || undefined,
      dateTo || undefined
    );
    setData(result);
    setLoading(false);
  }, [brand, dateFrom, dateTo]);

  useEffect(() => {
    load();
  }, [load]);

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-primary/40" />
        <p className="text-sm text-muted-foreground/60">Loading report data...</p>
      </div>
    );
  }

  // Chart data prep
  const dailyTrendData = data.dailyRows.map((row) => {
    const point: Record<string, unknown> = { date: fmtDate(row.date) };
    let total = 0;
    for (const ch of data.channels) {
      const qty = row.channels[ch]?.brQty || 0;
      point[ch] = qty;
      total += qty;
    }
    point["Total"] = total;
    return point;
  });

  const dailyRevenueData = data.dailyRows.map((row) => {
    const point: Record<string, unknown> = { date: fmtDate(row.date) };
    for (const ch of data.channels) {
      point[ch] = Number((row.channels[ch]?.brRevenue || 0).toFixed(2));
    }
    point["Total"] = Number(row.total.brRevenue.toFixed(2));
    return point;
  });

  // Daily MD% trend
  const dailyMdData = data.dailyRows.map((row) => ({
    date: fmtDate(row.date),
    md: Number((row.total.mdPct * 100).toFixed(1)),
  }));

  // Daily ASP trend
  const dailyAspData = data.dailyRows.map((row) => ({
    date: fmtDate(row.date),
    asp: Number(row.total.asp.toFixed(0)),
  }));

  // Pie chart data — channel share by revenue
  const pieDataRevenue = data.channelTotals
    .filter((c) => c.brRevenue > 0)
    .sort((a, b) => b.brRevenue - a.brRevenue)
    .map((c) => ({
      name: c.channel,
      value: Number(c.brRevenue.toFixed(2)),
      fill: CHANNEL_COLORS[c.channel] || fallbackColor,
    }));

  // Pie chart data — channel share by qty
  const pieDataQty = data.channelTotals
    .filter((c) => c.brQty > 0)
    .sort((a, b) => b.brQty - a.brQty)
    .map((c) => ({
      name: c.channel,
      value: c.brQty,
      fill: CHANNEL_COLORS[c.channel] || fallbackColor,
    }));

  // Radial bar for MD% gauge
  const mdGaugeData = [
    {
      name: "MD%",
      value: Number((data.grandTotal.mdPct * 100).toFixed(1)),
      fill: data.grandTotal.mdPct > 0.4 ? "#ef4444" : data.grandTotal.mdPct > 0.25 ? "#eab308" : "#22c55e",
    },
  ];

  // Channel performance cards data
  const topChannel = data.channelTotals.reduce(
    (best, c) => (c.brRevenue > best.brRevenue ? c : best),
    data.channelTotals[0]
  );

  // Daily detail table
  const dailyTableColumns = [
    { key: "date", label: "Date" },
    ...data.channels.flatMap((ch) => [
      { key: `${ch}_qty`, label: `${ch} Qty`, align: "right" as const, format: num },
      { key: `${ch}_rev`, label: `${ch} Rev(₹L)`, align: "right" as const, format: lakhs },
      { key: `${ch}_md`, label: `${ch} MD%`, align: "right" as const, format: pct },
    ]),
    { key: "total_qty", label: "Total Qty", align: "right" as const, format: num },
    { key: "total_rev", label: "Total Rev(₹L)", align: "right" as const, format: lakhs },
    { key: "total_md", label: "Total MD%", align: "right" as const, format: pct },
    {
      key: "total_asp",
      label: "ASP",
      align: "right" as const,
      format: (v: unknown) => `₹${Number(v || 0).toFixed(0)}`,
    },
  ];

  const dailyTableData = data.dailyRows.map((row) => {
    const flat: Record<string, unknown> = { date: fmtDate(row.date) };
    for (const ch of data.channels) {
      const m = row.channels[ch];
      flat[`${ch}_qty`] = m?.brQty || 0;
      flat[`${ch}_rev`] = m?.brRevenue || 0;
      flat[`${ch}_md`] = m?.mdPct || 0;
    }
    flat["total_qty"] = row.total.brQty;
    flat["total_rev"] = row.total.brRevenue;
    flat["total_md"] = row.total.mdPct;
    flat["total_asp"] = row.total.asp;
    return flat;
  });

  const noData = data.dailyRows.length === 0;

  // Compute day-over-day change for KPI sub text
  const lastDay = data.dailyRows[data.dailyRows.length - 1];
  const prevDay = data.dailyRows.length > 1 ? data.dailyRows[data.dailyRows.length - 2] : null;
  const qtyChange = prevDay && prevDay.total.brQty > 0
    ? ((lastDay.total.brQty - prevDay.total.brQty) / prevDay.total.brQty) * 100
    : null;
  const revChange = prevDay && prevDay.total.brRevenue > 0
    ? ((lastDay.total.brRevenue - prevDay.total.brRevenue) / prevDay.total.brRevenue) * 100
    : null;

  return (
    <div className="space-y-6">
      {/* Filter bar */}
      <div className="animate-fade-up relative z-[60] flex flex-wrap items-center gap-3 rounded-xl border border-border/50 bg-card/60 backdrop-blur-sm p-4 shadow-sm">
        <FilterDropdown
          label="Brand"
          value={brand}
          onChange={setBrand}
          icon={Package}
          options={data.brands.map((b) => ({ value: b, label: b }))}
        />

        <div className="h-5 w-px bg-border/40" />

        <DatePickerButton label="From" value={dateFrom} onChange={setDateFrom} />
        <span className="text-muted-foreground/30 text-xs font-medium">—</span>
        <DatePickerButton label="To" value={dateTo} onChange={setDateTo} />

        <div className="h-5 w-px bg-border/40" />

        <Button variant="outline" size="sm" onClick={load} disabled={loading} className="gap-1.5">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>

        {data.dailyRows.length > 0 && (
          <div className="ml-auto flex items-center gap-2 text-[11px] text-muted-foreground/50">
            <span className="font-mono">
              {fmtDate(data.dailyRows[0].date)} — {fmtDate(data.dailyRows[data.dailyRows.length - 1].date)}
            </span>
            <span className="text-muted-foreground/30">|</span>
            <span>{data.dailyRows.length} days</span>
          </div>
        )}
      </div>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 stagger-children">
        <ReportKPI
          label="Total BR Qty"
          value={num(data.grandTotal.brQty)}
          icon={ShoppingCart}
          sub={
            qtyChange !== null
              ? `${qtyChange >= 0 ? "+" : ""}${qtyChange.toFixed(1)}% vs prev day`
              : undefined
          }
        />
        <ReportKPI
          label="Total BR Revenue"
          value={lakhs(data.grandTotal.brRevenue)}
          icon={IndianRupee}
          sub={
            revChange !== null
              ? `${revChange >= 0 ? "+" : ""}${revChange.toFixed(1)}% vs prev day`
              : undefined
          }
        />
        <ReportKPI
          label="Markdown %"
          value={pct(data.grandTotal.mdPct)}
          icon={TrendingDown}
          sub={topChannel ? `Highest: ${topChannel.channel}` : undefined}
        />
        <ReportKPI
          label="Avg Selling Price"
          value={fmtCurrency(data.grandTotal.asp)}
          icon={Gauge}
          sub={`Across ${data.channels.length} channels`}
        />
      </div>

      {noData ? (
        <Card className="border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="h-14 w-14 rounded-2xl bg-muted/50 flex items-center justify-center">
              <BarChart3 className="h-7 w-7 text-muted-foreground/40" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-foreground/70">No data available</p>
              <p className="text-xs text-muted-foreground/50 mt-1">
                Import Order Status Report and Channel Inventory to see analytics
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Row 1: Area chart (qty) + Donut (revenue share) */}
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm lg:col-span-2">
              <CardHeader className="border-b border-border/40 pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-primary/60" />
                    <CardTitle className="text-sm font-bold">Daily Order Quantity</CardTitle>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground/40 uppercase tracking-wider">
                    Stacked by channel
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <ResponsiveContainer width="100%" height={340}>
                  <AreaChart data={dailyTrendData}>
                    <defs>
                      {data.channels.map((ch) => (
                        <linearGradient key={ch} id={`grad-${ch}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={CHANNEL_COLORS[ch] || fallbackColor} stopOpacity={0.4} />
                          <stop offset="100%" stopColor={CHANNEL_COLORS[ch] || fallbackColor} stopOpacity={0.05} />
                        </linearGradient>
                      ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.8 0 0 / 20%)" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: "oklch(0.5 0 0)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "oklch(0.5 0 0)" }}
                      axisLine={false}
                      tickLine={false}
                      width={45}
                    />
                    <RTooltip content={<ChartTooltip />} />
                    <Legend
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                    />
                    {data.channels.map((ch) => (
                      <Area
                        key={ch}
                        type="monotone"
                        dataKey={ch}
                        stackId="1"
                        stroke={CHANNEL_COLORS[ch] || fallbackColor}
                        fill={`url(#grad-${ch})`}
                        strokeWidth={1.5}
                      />
                    ))}
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
              <CardHeader className="border-b border-border/40 pb-3">
                <div className="flex items-center gap-2">
                  <PieChartIcon className="h-4 w-4 text-primary/60" />
                  <CardTitle className="text-sm font-bold">Revenue Share</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-2">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={pieDataRevenue}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {pieDataRevenue.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Pie>
                    <RTooltip
                      content={<ChartTooltip valuePrefix="₹" valueSuffix="L" />}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Custom legend */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 px-2">
                  {pieDataRevenue.map((entry) => (
                    <div key={entry.name} className="flex items-center gap-2 text-[11px]">
                      <div
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: entry.fill }}
                      />
                      <span className="text-muted-foreground/70 truncate">{entry.name}</span>
                      <span className="ml-auto font-mono font-medium tabular-nums text-foreground/80">
                        ₹{entry.value.toFixed(1)}L
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Row 2: Revenue trend + MD% gauge */}
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm lg:col-span-2">
              <CardHeader className="border-b border-border/40 pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <IndianRupee className="h-4 w-4 text-primary/60" />
                    <CardTitle className="text-sm font-bold">Revenue Trend (₹ Lakhs)</CardTitle>
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground/40 uppercase tracking-wider">
                    Per channel + total
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <ResponsiveContainer width="100%" height={340}>
                  <LineChart data={dailyRevenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.8 0 0 / 20%)" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: "oklch(0.5 0 0)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "oklch(0.5 0 0)" }}
                      axisLine={false}
                      tickLine={false}
                      width={50}
                    />
                    <RTooltip content={<ChartTooltip valuePrefix="₹" valueSuffix="L" />} />
                    <Legend
                      iconType="circle"
                      iconSize={8}
                      wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                    />
                    {data.channels.map((ch) => (
                      <Line
                        key={ch}
                        type="monotone"
                        dataKey={ch}
                        stroke={CHANNEL_COLORS[ch] || fallbackColor}
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4, strokeWidth: 2, fill: "#fff" }}
                      />
                    ))}
                    <Line
                      type="monotone"
                      dataKey="Total"
                      stroke="oklch(0.3 0 0)"
                      strokeWidth={2.5}
                      strokeDasharray="6 3"
                      dot={false}
                      activeDot={{ r: 5, strokeWidth: 2, fill: "#fff" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* MD% + ASP mini charts */}
            <div className="flex flex-col gap-4">
              <Card className="border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm flex-1">
                <CardHeader className="pb-0 pt-4 px-5">
                  <div className="flex items-center gap-2">
                    <TrendingDown className="h-3.5 w-3.5 text-primary/60" />
                    <CardTitle className="text-xs font-bold">Markdown % Trend</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-2">
                  <ResponsiveContainer width="100%" height={120}>
                    <AreaChart data={dailyMdData}>
                      <defs>
                        <linearGradient id="grad-md" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" hide />
                      <YAxis hide domain={["dataMin - 2", "dataMax + 2"]} />
                      <RTooltip
                        content={<ChartTooltip valueSuffix="%" />}
                      />
                      <Area
                        type="monotone"
                        dataKey="md"
                        stroke="#ef4444"
                        fill="url(#grad-md)"
                        strokeWidth={2}
                        dot={false}
                        name="MD%"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm flex-1">
                <CardHeader className="pb-0 pt-4 px-5">
                  <div className="flex items-center gap-2">
                    <Gauge className="h-3.5 w-3.5 text-primary/60" />
                    <CardTitle className="text-xs font-bold">ASP Trend</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-2">
                  <ResponsiveContainer width="100%" height={120}>
                    <AreaChart data={dailyAspData}>
                      <defs>
                        <linearGradient id="grad-asp" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.3} />
                          <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" hide />
                      <YAxis hide domain={["dataMin - 50", "dataMax + 50"]} />
                      <RTooltip
                        content={<ChartTooltip valuePrefix="₹" />}
                      />
                      <Area
                        type="monotone"
                        dataKey="asp"
                        stroke="#3b82f6"
                        fill="url(#grad-asp)"
                        strokeWidth={2}
                        dot={false}
                        name="ASP"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Row 3: Channel performance cards */}
          <div>
            <SectionHeader
              icon={Package}
              title="Channel Performance"
              description="Revenue, quantity, and markdown by channel"
            />
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {[...data.channelTotals]
                .sort((a, b) => b.brRevenue - a.brRevenue)
                .map((ch) => {
                  const color = CHANNEL_COLORS[ch.channel] || fallbackColor;
                  const isTop = ch.channel === topChannel?.channel;
                  return (
                    <Card
                      key={ch.channel}
                      className={`group border bg-card/80 backdrop-blur-sm shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 ${
                        isTop ? "border-primary/30" : "border-border/50"
                      }`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2.5">
                            <div
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: color }}
                            />
                            <span className="text-sm font-bold">{ch.channel}</span>
                            {isTop && (
                              <span className="text-[9px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">
                                Top
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-lg font-extrabold tabular-nums">
                            {lakhs(ch.brRevenue)}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-border/30">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/50 mb-0.5">
                              Qty
                            </p>
                            <p className="text-sm font-semibold tabular-nums font-mono">
                              {num(ch.brQty)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/50 mb-0.5">
                              MD%
                            </p>
                            <p className="text-sm font-semibold tabular-nums font-mono">
                              {pct(ch.mdPct)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/50 mb-0.5">
                              ASP
                            </p>
                            <p className="text-sm font-semibold tabular-nums font-mono">
                              {fmtCurrency(ch.asp)}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          </div>

          {/* Row 4: Channel comparison bar */}
          <Card className="border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
            <CardHeader className="border-b border-border/40 pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-primary/60" />
                  <CardTitle className="text-sm font-bold">Channel Comparison</CardTitle>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground/40 uppercase tracking-wider">
                  BR Revenue (₹ Lakhs)
                </span>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <ResponsiveContainer width="100%" height={Math.max(200, data.channelTotals.length * 48)}>
                <BarChart
                  data={[...data.channelTotals].sort((a, b) => b.brRevenue - a.brRevenue)}
                  layout="vertical"
                  margin={{ left: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.8 0 0 / 20%)" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: "oklch(0.5 0 0)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="channel"
                    width={85}
                    tick={{ fontSize: 12, fontWeight: 600, fill: "oklch(0.35 0 0)" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <RTooltip content={<ChartTooltip valuePrefix="₹" valueSuffix="L" />} />
                  <Bar dataKey="brRevenue" radius={[0, 8, 8, 0]} barSize={28} name="Revenue">
                    {data.channelTotals.map((entry) => (
                      <Cell
                        key={entry.channel}
                        fill={CHANNEL_COLORS[entry.channel] || fallbackColor}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </>
      )}

      {/* Channel totals table */}
      <Card className="border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
        <CardHeader className="border-b border-border/40 pb-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary/60" />
            <CardTitle className="text-sm font-bold">Channel Totals</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <ReportTable
            columns={channelColumns}
            data={data.channelTotals as unknown as Record<string, unknown>[]}
            exportFilename="bcbr-channel-totals"
          />
        </CardContent>
      </Card>

      {/* Daily detail table */}
      <Card className="border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
        <CardHeader className="border-b border-border/40 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary/60" />
            <CardTitle className="text-sm font-bold">Daily Detail</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          <ReportTable
            columns={dailyTableColumns}
            data={dailyTableData}
            exportFilename="bcbr-daily"
          />
        </CardContent>
      </Card>
    </div>
  );
}
