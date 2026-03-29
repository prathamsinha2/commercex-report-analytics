import { ReportShell } from "@/components/report-shell";

export default function DiscountPricingPage() {
  return (
    <ReportShell
      title="Discount/Pricing"
      description="MRP vs selling price analysis across marketplaces"
      phase="Phase 6"
      inputFiles={[
        "Internal Discount Format",
        "Marketplace Pricing Exports",
      ]}
      frequency="Irregular"
    />
  );
}
