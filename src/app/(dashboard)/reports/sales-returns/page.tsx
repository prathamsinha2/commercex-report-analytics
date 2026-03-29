import { SalesReturnsClient } from "./report-client";

export default function SalesReturnsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight">
          Sales/Returns
        </h1>
        <p className="text-sm text-muted-foreground">
          Daily sales and returns trend
        </p>
      </div>
      <SalesReturnsClient />
    </div>
  );
}
