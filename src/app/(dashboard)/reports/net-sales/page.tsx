import { NetSalesClient } from "./report-client";

export default function NetSalesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight">
          Net Sales Summary
        </h1>
        <p className="text-sm text-muted-foreground">
          Gross sales minus returns by channel — MTD and YTD
        </p>
      </div>
      <NetSalesClient />
    </div>
  );
}
