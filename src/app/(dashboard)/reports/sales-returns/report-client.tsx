"use client";

import { useState, useEffect, useCallback } from "react";
import {
  LineChart,
  Line,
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
import { fetchSalesReturns } from "./actions";

const currency = (v: unknown) =>
  `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const columns = [
  { key: "date", label: "Date" },
  { key: "orders", label: "Orders", align: "right" as const },
  {
    key: "sales",
    label: "Sales",
    align: "right" as const,
    format: currency,
  },
  { key: "returns", label: "Returns", align: "right" as const },
  {
    key: "return_value",
    label: "Return Value",
    align: "right" as const,
    format: currency,
  },
  {
    key: "net",
    label: "Net",
    align: "right" as const,
    format: currency,
  },
];

type Data = Awaited<ReturnType<typeof fetchSalesReturns>>;

export function SalesReturnsClient() {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [brand, setBrand] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [channel, setChannel] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const result = await fetchSalesReturns({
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
    net: Number(row.sales || 0) - Number(row.return_value || 0),
  }));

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
        <ReportKPI label="Total Orders" value={data.totals.totalOrders} />
        <ReportKPI
          label="Gross Sales"
          value={currency(data.totals.grossSales)}
        />
        <ReportKPI
          label="Net Sales"
          value={currency(
            Number(data.totals.grossSales || 0) -
              Number(data.totals.returnValue || 0)
          )}
        />
        <ReportKPI
          label="Return %"
          value={`${
            data.totals.totalOrders > 0
              ? ((data.totals.totalReturns / data.totals.totalOrders) * 100).toFixed(1)
              : "0.0"
          }%`}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sales vs Returns Trend</CardTitle>
        </CardHeader>
        <CardContent>
          {data.data.length === 0 ? (
            <div className="text-center py-12 text-sm text-muted-foreground">
              No data available.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={data.data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip formatter={(v) => Number(v).toLocaleString()} />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="sales"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="return_value"
                  stroke="#dc2626"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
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
            exportFilename="sales-returns"
          />
        </CardContent>
      </Card>
    </div>
  );
}
