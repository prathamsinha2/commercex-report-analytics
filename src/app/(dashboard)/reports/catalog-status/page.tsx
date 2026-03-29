import { ReportShell } from "@/components/report-shell";

export default function CatalogStatusPage() {
  return (
    <ReportShell
      title="Catalog Status"
      description="Live vs delisted SKUs per marketplace"
      phase="Phase 5"
      inputFiles={[
        "VMS Vendor Inventory",
        "Marketplace Catalog Exports",
      ]}
      frequency="Weekly"
    />
  );
}
