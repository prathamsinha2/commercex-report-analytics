import { BCBRClient } from "./report-client";
import { BarChart3 } from "lucide-react";

export default function BCBRPage() {
  return (
    <div className="space-y-8">
      <div className="animate-fade-up flex items-start gap-4">
        <div className="flex items-center justify-center h-11 w-11 rounded-xl bg-primary/10 shrink-0">
          <BarChart3 className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">BCBR</h1>
          <p className="text-sm text-muted-foreground/70 mt-0.5">
            Brand-Channel Buying Report — Daily
          </p>
        </div>
      </div>
      <BCBRClient />
    </div>
  );
}
