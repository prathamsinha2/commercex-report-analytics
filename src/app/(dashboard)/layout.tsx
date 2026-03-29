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
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border/60 bg-card px-6">
          <SidebarTrigger className="-ml-1 text-foreground/70 hover:text-primary transition-colors" />
          <Separator orientation="vertical" className="mr-2 h-4" />
        </header>
        <main className="flex-1 bg-background p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
