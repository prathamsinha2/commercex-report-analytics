"use client";

import { useState, useEffect, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { ReportKPI } from "@/components/report-kpi";
import { ReportFilters } from "@/components/report-filters";
import { ReportTable } from "@/components/report-table";
import { fetchStateReturns } from "./actions";

const currency = (v: unknown) =>
  `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const columns = [
  { key: "state", label: "State" },
  { key: "count", label: "Returns", align: "right" as const },
  {
    key: "total_value",
    label: "Total Value",
    align: "right" as const,
    format: currency,
  },
  {
    key: "avg_value",
    label: "Avg Value",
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

type Data = Awaited<ReturnType<typeof fetchStateReturns>>;

export function StateReturnsClient() {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [brand, setBrand] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [channel, setChannel] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const result = await fetchStateReturns({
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
    avg_value:
      row.count > 0 ? row.total_value / row.count : 0,
    pct:
      data.kpis.totalReturns > 0
        ? (row.count / data.kpis.totalReturns) * 100
        : 0,
  }));

  const chartData = data.data.slice(0, 20);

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
        <ReportKPI
          label="Total Value"
          value={currency(data.kpis.totalValue)}
        />
        <ReportKPI label="States" value={data.kpis.uniqueStates} />
        <ReportKPI label="Top State" value={data.kpis.topState} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Returns by State</CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length === 0 ? (
            <div className="text-center py-12 text-sm text-muted-foreground">
              No data available. Import Return Order Report first.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={chartData} layout="vertical" margin={{ left: 80 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="state" width={80} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => Number(v).toLocaleString()} />
                <Bar dataKey="count" fill="#2563eb" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Details</CardTitle>
        </CardHeader>
        <CardContent>
          <ReportTable
            columns={columns}
            data={tableData}
            exportFilename="state-returns"
          />
        </CardContent>
      </Card>
    </div>
  );
}
