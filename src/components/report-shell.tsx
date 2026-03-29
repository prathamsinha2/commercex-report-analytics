import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ReportShellProps {
  title: string;
  description: string;
  phase: string;
  inputFiles: string[];
  frequency: string;
}

export function ReportShell({
  title,
  description,
  phase,
  inputFiles,
  frequency,
}: ReportShellProps) {
  return (
    <div className="space-y-6">
      {/* Report Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight">{title}</h1>
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        </div>
        <Badge className="text-xs font-semibold">{phase}</Badge>
      </div>

      {/* Info Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-none shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Input Files
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="text-sm space-y-1">
              {inputFiles.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Frequency
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm font-medium">{frequency}</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
              Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">
              Not yet implemented. Data pipeline and report views coming in{" "}
              <span className="font-semibold text-primary">{phase}</span>.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filter bar placeholder */}
      <Card className="border-none shadow-sm">
        <CardContent className="flex gap-3 p-4 text-sm text-muted-foreground">
          [Brand filter] [Date Range] [Category] [Channel] — filters coming with report implementation
        </CardContent>
      </Card>

      {/* KPI cards placeholder */}
      <div className="grid gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="border-none shadow-sm">
            <CardContent className="p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-1">
                KPI {i + 1}
              </div>
              <div className="text-3xl font-black tracking-tight">—</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart placeholder */}
      <Card className="border-none shadow-sm">
        <CardContent className="flex items-center justify-center py-20 text-sm text-muted-foreground">
          Chart visualization will appear here
        </CardContent>
      </Card>

      {/* Table placeholder */}
      <Card className="border-none shadow-sm">
        <CardContent className="flex items-center justify-center py-20 text-sm text-muted-foreground">
          Data table will appear here
        </CardContent>
      </Card>
    </div>
  );
}
