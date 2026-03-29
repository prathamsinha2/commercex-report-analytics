"use client";

import { useState, useEffect, useCallback } from "react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { ReportKPI } from "@/components/report-kpi";
import { ReportFilters } from "@/components/report-filters";
import { ReportTable } from "@/components/report-table";
import { fetchReturnReasons } from "./actions";

const COLORS = [
  "#2563eb",
  "#7c3aed",
  "#db2777",
  "#ea580c",
  "#059669",
  "#0891b2",
  "#ca8a04",
  "#dc2626",
  "#9333ea",
  "#16a34a",
];

const currency = (v: unknown) =>
  `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const columns = [
  { key: "reason", label: "Reason for Return" },
  { key: "qc_reason", label: "QC Reason" },
  { key: "count", label: "Returns", align: "right" as const },
  {
    key: "total_value",
    label: "Total Value",
    align: "right" as const,
    format: currency,
  },
  {
    key: "pct",
    label: "% of Total",
    align: "right" as const,
    format: (v: unknown) => `${Number(v || 0).toFixed(1)}%`,
  },
];

type Data = Awaited<ReturnType<typeof fetchReturnReasons>>;

export function ReturnReasonsClient() {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [brand, setBrand] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [channel, setChannel] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const result = await fetchReturnReasons({
      brand: brand || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
      channel: channel || undefined,
    });
    setData(result);
    setLoading(false);
  }, [brand, dateFrom, dateTo, channel]);

  useEffect(() => {
    load();
  }, [load]);

  if (!data) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const tableData = data.data.map((row) => ({
    ...row,
    reason: row.reason || "Unknown",
    qc_reason: row.qc_reason || "N/A",
    pct:
      data.kpis.totalReturns > 0
        ? (row.count / data.kpis.totalReturns) * 100
        : 0,
  }));

  const noData = data.reasonChart.length === 0;

  return (
    <div className="space-y-6">
      <ReportFilters
        brand={brand}
        dateFrom={dateFrom}
        dateTo={dateTo}
        channel={channel}
        channels={data.filterOptions.channels}
        onBrandChange={setBrand}
        onDateFromChange={setDateFrom}
        onDateToChange={setDateTo}
        onChannelChange={setChannel}
        onRefresh={load}
        loading={loading}
      />

      <div className="grid gap-4 md:grid-cols-4">
        <ReportKPI label="Total Returns" value={data.kpis.totalReturns} />
        <ReportKPI label="Total Value" value={currency(data.kpis.totalValue)} />
        <ReportKPI label="Unique Reasons" value={data.kpis.uniqueReasons} />
        <ReportKPI label="Top Reason" value={data.kpis.topReason} />
      </div>

      {noData ? (
        <Card>
          <CardContent className="text-center py-12 text-sm text-muted-foreground">
            No data available. Import Return Order Report first.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">By Return Reason</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={data.reasonChart}
                    dataKey="count"
                    nameKey="reason"
                    cx="50%"
                    cy="50%"
                    outerRadius={120}
                    label={({ name, percent }: { name?: string; percent?: number }) =>
                      `${(name || "").slice(0, 15)}${(name || "").length > 15 ? "…" : ""} (${((percent || 0) * 100).toFixed(0)}%)`
                    }
                    labelLine={false}
                  >
                    {data.reasonChart.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">By QC Reason</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={data.qcChart}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="qc_reason"
                    tick={{ fontSize: 11 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis />
                  <Tooltip formatter={(v) => Number(v).toLocaleString()} />
                  <Bar
                    dataKey="count"
                    fill="#db2777"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Details</CardTitle>
        </CardHeader>
        <CardContent>
          <ReportTable
            columns={columns}
            data={tableData}
            exportFilename="return-reasons"
          />
        </CardContent>
      </Card>
    </div>
  );
}
