import { Card, CardContent } from "@/components/ui/card";
import { type LucideIcon } from "lucide-react";

interface ReportKPIProps {
  label: string;
  value: string | number;
  sub?: string;
  icon?: LucideIcon;
}

export function ReportKPI({ label, value, sub, icon: Icon }: ReportKPIProps) {
  return (
    <Card className="kpi-card group relative overflow-hidden border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
      <div className="absolute top-0 left-0 h-[2px] w-full bg-gradient-to-r from-primary/60 via-primary/20 to-transparent" />
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground/70">
            {label}
          </span>
          {Icon && (
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary/8 group-hover:bg-primary/12 transition-colors">
              <Icon className="h-4 w-4 text-primary" />
            </div>
          )}
        </div>
        <div className="text-3xl font-extrabold tracking-tight">
          {typeof value === "number" ? value.toLocaleString() : value}
        </div>
        {sub && (
          <p className="text-xs text-muted-foreground mt-1.5">{sub}</p>
        )}
      </CardContent>
    </Card>
  );
}
