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
import { fetchVelocityMatrix } from "./actions";

const currency = (v: unknown) =>
  `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const columns = [
  { key: "style", label: "Style" },
  { key: "description", label: "Description" },
  { key: "brand", label: "Brand" },
  { key: "category", label: "Category" },
  { key: "units_sold", label: "Units Sold", align: "right" as const },
  {
    key: "gross_sales",
    label: "Gross Sales",
    align: "right" as const,
    format: currency,
  },
  { key: "units_returned", label: "Units Returned", align: "right" as const },
  {
    key: "return_pct",
    label: "Return %",
    align: "right" as const,
    format: (v: unknown) => `${Number(v || 0).toFixed(1)}%`,
  },
  { key: "velocity", label: "Velocity" },
];

type Data = Awaited<ReturnType<typeof fetchVelocityMatrix>>;

export function VelocityMatrixClient() {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [brand, setBrand] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [channel, setChannel] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const result = await fetchVelocityMatrix({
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

  const fastCount = data.data.filter((r) => r.velocity === "Fast").length;
  const slowCount = data.data.filter((r) => r.velocity === "Slow").length;
  const deadCount = data.data.filter((r) => r.velocity === "Dead").length;

  const chartData = [...data.data]
    .sort((a, b) => Number(b.units_sold || 0) - Number(a.units_sold || 0))
    .slice(0, 20)
    .map(({ style: styleName, ...rest }) => ({ styleName, ...rest }));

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
        <ReportKPI label="Total SKUs" value={data.data.length} />
        <ReportKPI label="Fast Movers" value={fastCount} />
        <ReportKPI label="Slow Movers" value={slowCount} />
        <ReportKPI label="Dead Stock" value={deadCount} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Top 20 Styles by Units Sold
          </CardTitle>
        </CardHeader>
        <CardContent>
          {chartData.length === 0 ? (
            <div className="text-center py-12 text-sm text-muted-foreground">
              No data available.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={500}>
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ left: 120 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis
                  type="category"
                  dataKey="styleName"
                  width={120}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip formatter={(v) => Number(v).toLocaleString()} />
                <Bar
                  dataKey="units_sold"
                  fill="#2563eb"
                  radius={[0, 4, 4, 0]}
                />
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
            data={data.data}
            exportFilename="velocity-matrix"
          />
        </CardContent>
      </Card>
    </div>
  );
}
