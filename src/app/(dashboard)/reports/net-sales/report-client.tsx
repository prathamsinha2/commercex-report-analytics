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
import { fetchNetSales } from "./actions";

const currency = (v: unknown) =>
  `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const columns = [
  { key: "channel", label: "Channel" },
  { key: "orders", label: "Orders", align: "right" as const },
  { key: "units", label: "Units", align: "right" as const },
  {
    key: "gross_sales",
    label: "Gross Sales",
    align: "right" as const,
    format: currency,
  },
  {
    key: "return_value",
    label: "Return Value",
    align: "right" as const,
    format: currency,
  },
  {
    key: "net_sales",
    label: "Net Sales",
    align: "right" as const,
    format: currency,
  },
];

type Data = Awaited<ReturnType<typeof fetchNetSales>>;

export function NetSalesClient() {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [brand, setBrand] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [channel, setChannel] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    const result = await fetchNetSales({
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
        <ReportKPI
          label="Gross Sales"
          value={currency(data.totals.grossSales)}
        />
        <ReportKPI
          label="Return Value"
          value={currency(data.totals.returnValue)}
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
          <CardTitle className="text-base">Net Sales by Channel</CardTitle>
        </CardHeader>
        <CardContent>
          {data.data.length === 0 ? (
            <div className="text-center py-12 text-sm text-muted-foreground">
              No data available.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={data.data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="channel" tick={{ fontSize: 12 }} />
                <YAxis />
                <Tooltip formatter={(v) => Number(v).toLocaleString()} />
                <Bar
                  dataKey="net_sales"
                  fill="#2563eb"
                  radius={[4, 4, 0, 0]}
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
            exportFilename="net-sales"
          />
        </CardContent>
      </Card>
    </div>
  );
}
