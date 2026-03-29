import { SalesMISClient } from "./report-client";

export default function SalesMISPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight">
          Sales MIS + Brand Overview
        </h1>
        <p className="text-sm text-muted-foreground">
          Monthly sales performance by brand and category
        </p>
      </div>
      <SalesMISClient />
    </div>
  );
}
