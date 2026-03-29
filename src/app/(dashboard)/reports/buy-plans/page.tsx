import { ReportShell } from "@/components/report-shell";

export default function BuyPlansPage() {
  return (
    <ReportShell
      title="Buy Plans"
      description="Purchase planning and category allocation"
      phase="Phase 6"
      inputFiles={[
        "Internal Buy Plan Format",
        "Category Master",
      ]}
      frequency="Irregular"
    />
  );
}
