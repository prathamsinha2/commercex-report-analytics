import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ShoppingCart,
  Undo2,
  Percent,
  DollarSign,
  ArrowRight,
} from "lucide-react";

const kpis = [
  { title: "Total Orders (MTD)", icon: ShoppingCart },
  { title: "Total Returns (MTD)", icon: Undo2 },
  { title: "Return %", icon: Percent },
  { title: "Net Sales (MTD)", icon: DollarSign },
];

const reports = [
  { name: "BCBR", href: "/reports/bcbr", status: "Phase 5" },
  { name: "Sales MIS + Brand Overview", href: "/reports/sales-mis", status: "Phase 4" },
  { name: "Sales/Returns", href: "/reports/sales-returns", status: "Phase 4" },
  { name: "Returns Type/City", href: "/reports/returns-type-city", status: "Phase 3" },
  { name: "State-wise Returns", href: "/reports/state-returns", status: "Phase 3" },
  { name: "Return Reasons", href: "/reports/return-reasons", status: "Phase 3" },
  { name: "Net Sales Summary", href: "/reports/net-sales", status: "Phase 4" },
  { name: "Catalog Status", href: "/reports/catalog-status", status: "Phase 5" },
  { name: "Discount/Pricing", href: "/reports/discount-pricing", status: "Phase 6" },
  { name: "Buy Plans", href: "/reports/buy-plans", status: "Phase 6" },
  { name: "Velocity Matrix", href: "/reports/velocity-matrix", status: "Phase 4" },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          commerceX Analytics Portal
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.title} className="border-none shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">
                {kpi.title}
              </CardTitle>
              <kpi.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-black tracking-tight">—</div>
              <p className="text-xs text-muted-foreground mt-1">
                Import data to see metrics
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Imports */}
      <Card className="border-none shadow-sm">
        <CardHeader className="border-b border-border/60">
          <CardTitle className="text-base font-bold">Recent Imports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
            No imports yet. Go to{" "}
            <a href="/import" className="mx-1 text-primary font-semibold hover:underline">
              Import Data
            </a>{" "}
            to get started.
          </div>
        </CardContent>
      </Card>

      {/* Reports */}
      <div>
        <h2 className="text-xl font-black tracking-tight mb-4">Reports</h2>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => (
            <a key={report.href} href={report.href} className="group">
              <Card className="border-none shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 cursor-pointer">
                <CardContent className="flex items-center justify-between p-4">
                  <span className="text-sm font-semibold group-hover:text-primary transition-colors">
                    {report.name}
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs font-medium">
                      {report.status}
                    </Badge>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </div>
                </CardContent>
              </Card>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
