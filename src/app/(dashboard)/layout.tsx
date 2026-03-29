import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Separator } from "@/components/ui/separator";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="overflow-x-hidden">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-border/40 bg-background/80 backdrop-blur-xl px-6">
          <SidebarTrigger className="-ml-1 text-foreground/50 hover:text-primary transition-colors" />
          <Separator orientation="vertical" className="mr-2 h-4 bg-border/60" />
          <div className="flex-1" />
          <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] font-medium text-muted-foreground/60 tracking-wide">LIVE</span>
        </header>
        <main className="flex-1 bg-dot-grid p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
