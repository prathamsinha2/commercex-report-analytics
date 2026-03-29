import { StateReturnsClient } from "./report-client";

export default function StateReturnsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight">
          State-wise Return Summary
        </h1>
        <p className="text-sm text-muted-foreground">
          Returns aggregated by customer state — MTD
        </p>
      </div>
      <StateReturnsClient />
    </div>
  );
}
