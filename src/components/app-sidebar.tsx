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
      <SidebarHeader className="border-b border-sidebar-border px-4 py-4">
        <Link href="/" className="flex items-center">
          <Image
            src="/logo-light.png"
            alt="commerceX"
            width={150}
            height={14}
            className="h-auto"
            priority
          />
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {navItems.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={<Link href={item.href} />}
                      isActive={pathname === item.href}
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <UserButton />
      </SidebarFooter>
    </Sidebar>
  );
}
