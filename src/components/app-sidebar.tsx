"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import {
  LayoutDashboard,
  FileDown,
  BarChart3,
  ShoppingCart,
  Undo2,
  MapPin,
  Map,
  MessageSquareWarning,
  DollarSign,
  PackageSearch,
  Tags,
  ClipboardList,
  Zap,
  Settings,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const navItems = [
  {
    label: "Overview",
    items: [
      // TODO: Activate these pages later
      // { title: "Dashboard", href: "/", icon: LayoutDashboard },
      { title: "Import Data", href: "/import", icon: FileDown },
    ],
  },
  {
    label: "Reports",
    items: [
      { title: "BCBR", href: "/reports/bcbr", icon: BarChart3 },
      // TODO: Activate these report pages later
      // { title: "Sales MIS", href: "/reports/sales-mis", icon: ShoppingCart },
      // { title: "Sales/Returns", href: "/reports/sales-returns", icon: Undo2 },
      // { title: "Returns Type/City", href: "/reports/returns-type-city", icon: MapPin },
      // { title: "State Returns", href: "/reports/state-returns", icon: Map },
      // { title: "Return Reasons", href: "/reports/return-reasons", icon: MessageSquareWarning },
      // { title: "Net Sales", href: "/reports/net-sales", icon: DollarSign },
      // { title: "Catalog Status", href: "/reports/catalog-status", icon: PackageSearch },
      // { title: "Discount/Pricing", href: "/reports/discount-pricing", icon: Tags },
      // { title: "Buy Plans", href: "/reports/buy-plans", icon: ClipboardList },
      // { title: "Velocity Matrix", href: "/reports/velocity-matrix", icon: Zap },
    ],
  },
  {
    label: "Admin",
    items: [{ title: "Settings", href: "/settings", icon: Settings }],
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border px-5 py-5">
        <Link href="/" className="flex items-center gap-2 no-underline">
          <Image
            src="/logo-light.png"
            alt="commerceX"
            width={140}
            height={13}
            className="h-auto opacity-90 hover:opacity-100 transition-opacity"
            priority
          />
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2 pt-2">
        {navItems.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-[10px] font-bold uppercase tracking-[0.15em] text-sidebar-foreground/30 px-3 mb-1">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        render={<Link href={item.href} className="no-underline" />}
                        isActive={active}
                        className={active ? "sidebar-active-glow" : ""}
                      >
                        <item.icon className={`h-4 w-4 ${active ? "text-primary" : ""}`} />
                        <span className={`text-[13px] ${active ? "font-semibold" : "font-medium"}`}>
                          {item.title}
                        </span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <UserButton />
      </SidebarFooter>
    </Sidebar>
  );
}
