"use client";

import { useState, useEffect, useCallback } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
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
} from "lucide-react";
import { ReportKPI } from "@/components/report-kpi";
import { ReportTable } from "@/components/report-table";
import { fetchBCBR, type BCBRData } from "./actions";

const CHANNEL_COLORS: Record<string, string> = {
  MYNTRA: "#2563eb",
  NYKAA: "#9333ea",
  FLIPKART: "#f59e0b",
  TATACLIQ: "#06b6d4",
  COCOBLU: "#10b981",
  GOFYND: "#f97316",
};

const fallbackColor = "#94a3b8";

const lakhs = (v: unknown) =>
  `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}L`;

const pct = (v: unknown) => `${(Number(v || 0) * 100).toFixed(1)}%`;

const num = (v: unknown) => Number(v || 0).toLocaleString();

const fmtDate = (d: string) => {
  const dt = new Date(d);
  return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

const channelColumns = [
  { key: "channel", label: "Channel" },
  { key: "openInventory", label: "Open Inv Exposed", align: "right" as const, format: num },
  { key: "brQty", label: "BR Qty", align: "right" as const, format: num },
  { key: "brRevenue", label: "BR Revenue (₹L)", align: "right" as const, format: lakhs },
  { key: "mdPct", label: "MD%", align: "right" as const, format: pct },
  { key: "rosPerDay", label: "ROS/Day", align: "right" as const, format: (v: unknown) => (v === null ? "N/A" : Number(v).toFixed(4)) },
  { key: "asp", label: "ASP", align: "right" as const, format: (v: unknown) => `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}` },
];

export function BCBRClient() {
  const [data, setData] = useState<BCBRData | null>(null);
  const [loading, setLoading] = useState(true);
  const [brand, setBrand] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const result = await fetchBCBR(brand || undefined);
    setData(result);
    setLoading(false);
  }, [brand]);

  useEffect(() => {
    load();
  }, [load]);

  if (!data) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Chart data prep
  const dailyTrendData = data.dailyRows.map((row) => {
    const point: Record<string, unknown> = { date: fmtDate(row.date) };
    for (const ch of data.channels) {
      point[ch] = row.channels[ch]?.brQty || 0;
    }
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

  // Pie chart data — channel share by qty
  const pieData = data.channelTotals
    .filter((c) => c.brQty > 0)
    .map((c) => ({
      name: c.channel,
      value: c.brQty,
      fill: CHANNEL_COLORS[c.channel] || fallbackColor,
    }));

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
    { key: "total_asp", label: "ASP", align: "right" as const, format: (v: unknown) => `₹${Number(v || 0).toFixed(0)}` },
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

  return (
    <div className="space-y-8">
      {/* Brand filter */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="rounded-lg border border-input bg-card px-4 py-2 text-sm font-medium shadow-sm"
        >
          <option value="">All Brands</option>
          {data.brands.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
        <Button variant="outline" size="sm" onClick={load} disabled={loading} className="shadow-sm">
          <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <ReportKPI label="Total BR Qty" value={num(data.grandTotal.brQty)} icon={ShoppingCart} />
        <ReportKPI label="Total BR Revenue" value={lakhs(data.grandTotal.brRevenue)} icon={IndianRupee} />
        <ReportKPI label="Total MD%" value={pct(data.grandTotal.mdPct)} icon={TrendingDown} />
        <ReportKPI
          label="ASP"
          value={`₹${data.grandTotal.asp.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
          icon={Gauge}
        />
      </div>

      {noData ? (
        <Card className="border-none shadow-sm">
          <CardContent className="text-center py-16 text-sm text-muted-foreground">
            No data available. Import Order Status Report and Channel Inventory first.
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Row 1: Stacked bar + Channel share pie */}
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="border-none shadow-sm lg:col-span-2">
              <CardHeader className="border-b border-border/60">
                <CardTitle className="text-base font-bold">Daily BR Quantity by Channel</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={dailyTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,.1)" }}
                    />
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                    {data.channels.map((ch) => (
                      <Bar
                        key={ch}
                        dataKey={ch}
                        stackId="a"
                        fill={CHANNEL_COLORS[ch] || fallbackColor}
                        radius={ch === data.channels[data.channels.length - 1] ? [4, 4, 0, 0] : undefined}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm">
              <CardHeader className="border-b border-border/60">
                <CardTitle className="text-base font-bold">Channel Share (Qty)</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <ResponsiveContainer width="100%" height={320}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={110}
                      paddingAngle={2}
                      label={({ name, percent }: { name?: string; percent?: number }) =>
                        `${name} ${((percent || 0) * 100).toFixed(0)}%`
                      }
                      labelLine={false}
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => Number(v).toLocaleString()} />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Row 2: Revenue trend lines */}
          <Card className="border-none shadow-sm">
            <CardHeader className="border-b border-border/60">
              <CardTitle className="text-base font-bold">Daily BR Revenue Trend (₹ Lakhs)</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={dailyRevenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(v) => `₹${Number(v).toFixed(2)}L`}
                    contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,.1)" }}
                  />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                  {data.channels.map((ch) => (
                    <Line
                      key={ch}
                      type="monotone"
                      dataKey={ch}
                      stroke={CHANNEL_COLORS[ch] || fallbackColor}
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  ))}
                  <Line
                    type="monotone"
                    dataKey="Total"
                    stroke="#0f172a"
                    strokeWidth={2.5}
                    strokeDasharray="6 3"
                    dot={{ r: 3, fill: "#0f172a" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Row 3: Channel summary bar */}
          <Card className="border-none shadow-sm">
            <CardHeader className="border-b border-border/60">
              <CardTitle className="text-base font-bold">Channel Summary — BR Revenue (₹ Lakhs)</CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={data.channelTotals} layout="vertical" margin={{ left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="channel" width={90} tick={{ fontSize: 12, fontWeight: 600 }} />
                  <Tooltip
                    formatter={(v) => `₹${Number(v).toFixed(2)}L`}
                    contentStyle={{ borderRadius: 8, border: "none", boxShadow: "0 4px 12px rgba(0,0,0,.1)" }}
                  />
                  <Bar dataKey="brRevenue" radius={[0, 6, 6, 0]}>
                    {data.channelTotals.map((entry) => (
                      <Cell key={entry.channel} fill={CHANNEL_COLORS[entry.channel] || fallbackColor} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </>
      )}

      {/* Channel totals table */}
      <Card className="border-none shadow-sm">
        <CardHeader className="border-b border-border/60">
          <CardTitle className="text-base font-bold">Channel Totals</CardTitle>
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
      <Card className="border-none shadow-sm">
        <CardHeader className="border-b border-border/60">
          <CardTitle className="text-base font-bold">Daily Detail</CardTitle>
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
