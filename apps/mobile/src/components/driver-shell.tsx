"use client";

import { cn } from "@pèlerin-apps/ui/lib/utils";
import { History, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/history", label: "History", icon: History },
];

export default function DriverShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-svh flex-col">
      <main className="flex-1">{children}</main>

      <nav className="safe-area-bottom border-t bg-background">
        <div className="mx-auto flex max-w-lg">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                className={cn(
                  "flex flex-1 flex-col items-center gap-0.5 py-3 text-muted-foreground transition-colors",
                  isActive && "font-medium text-foreground"
                )}
                href={item.href}
                key={item.href}
              >
                <item.icon className="h-5 w-5" />
                <span className="text-xs">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
