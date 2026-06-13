"use client";

import { Button } from "@pèlerin-apps/ui/components/button";
import { cn } from "@pèlerin-apps/ui/lib/utils";
import {
  Boxes,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  Package,
  Store,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useSidebarStore } from "@/stores/sidebar";

interface DashboardSidebarProps {
  user: {
    name?: string | null;
    email?: string | null;
  };
}

const navItems = [
  {
    href: "/dashboard" as const,
    label: "Overview",
    icon: LayoutDashboard,
  },
  {
    href: "/dashboard/orders" as const,
    label: "Orders",
    icon: Boxes,
  },
  {
    href: "/dashboard/inventory" as const,
    label: "Inventory",
    icon: Package,
  },
  {
    href: "/dashboard/drivers" as const,
    label: "Drivers",
    icon: Truck,
  },
  {
    href: "/dashboard/storefront" as const,
    label: "Storefront",
    icon: Store,
  },
  {
    href: "/dashboard/revenue" as const,
    label: "Revenue",
    icon: CreditCard,
  },
];

export default function DashboardSidebar({ user }: DashboardSidebarProps) {
  const pathname = usePathname();
  const { isCollapsed, toggle } = useSidebarStore();

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-r bg-card transition-all duration-300",
        isCollapsed ? "w-16" : "w-56"
      )}
    >
      {/* Header */}
      <div
        className={cn(
          "flex items-center border-b px-3 py-3",
          isCollapsed ? "justify-center" : "justify-between"
        )}
      >
        {!isCollapsed && (
          <span className="truncate font-semibold text-sm">
            {user.name ?? "Dashboard"}
          </span>
        )}
        <Button
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="h-8 w-8 shrink-0"
          onClick={toggle}
          size="icon"
          variant="ghost"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 p-2">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 font-medium text-sm transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                isCollapsed && "justify-center px-2"
              )}
              href={item.href as never}
              key={item.href}
              title={isCollapsed ? item.label : undefined}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {!isCollapsed && <span>{item.label}</span>}
              {isActive && !isCollapsed && (
                <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer — user info */}
      <div className={cn("border-t p-3", isCollapsed && "flex justify-center")}>
        {isCollapsed ? (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 font-medium text-primary text-xs">
            {user.name?.charAt(0).toUpperCase() ?? "U"}
          </div>
        ) : (
          <div className="space-y-0.5">
            <p className="truncate font-medium text-xs">{user.name}</p>
            <p className="truncate text-muted-foreground text-xs">
              {user.email}
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
