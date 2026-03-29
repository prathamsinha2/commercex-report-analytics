import { ReturnReasonsClient } from "./report-client";

export default function ReturnReasonsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black tracking-tight">Return Reasons</h1>
        <p className="text-sm text-muted-foreground">
          Analysis of return reasons and QC outcomes — MTD
        </p>
      </div>
      <ReturnReasonsClient />
    </div>
  );
}
