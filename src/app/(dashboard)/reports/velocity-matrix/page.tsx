import { VelocityMatrixClient } from "./report-client";

export default function VelocityMatrixPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight">
          Velocity Matrix
        </h1>
        <p className="text-sm text-muted-foreground">
          3-month sell-through rate and fast/slow/dead classification
        </p>
      </div>
      <VelocityMatrixClient />
    </div>
  );
}
