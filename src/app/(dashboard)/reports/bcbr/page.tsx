import { BCBRClient } from "./report-client";

export default function BCBRPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black tracking-tight">BCBR</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Brand-Channel Buying Report — Daily
        </p>
      </div>
      <BCBRClient />
    </div>
  );
}
