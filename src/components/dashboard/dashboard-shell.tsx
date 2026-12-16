"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, LogOut, Menu } from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { NotificationBell } from "@/components/dashboard/notification-bell";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DASHBOARD_NAV, ROLE_LABELS } from "@/lib/dashboard-nav";
import { ROLE_HOME } from "@/lib/constants";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useLogout } from "@/hooks/use-logout";
import type { AppUser } from "@/lib/app-user";

interface DashboardShellProps {
  role: AppUser["role"];
  user: AppUser;
  children: React.ReactNode;
}

/**
 * Shared dashboard chrome for Customer, Manager and Admin:
 * quiet sidebar + compact top bar (notifications + profile menu) + content area.
 */
export function DashboardShell({ role, user, children }: DashboardShellProps) {
  const pathname = usePathname();
  const logout = useLogout();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = DASHBOARD_NAV[role];
  const home = ROLE_HOME[role];
  const roleLabel = ROLE_LABELS[role];

  function isActive(href: string) {
    return href === home ? pathname === home : pathname.startsWith(href);
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-sidebar-border px-5">
        <BrandLogo href="/" size="sm" />
      </div>

      <p className="px-5 pt-5 pb-2 text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
        {roleLabel}
      </p>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3" aria-label="Dashboard navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] font-medium transition-colors",
                active
                  ? "bg-sidebar-accent text-foreground"
                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
              )}
            >
              <Icon className={cn("size-4 shrink-0", active ? "text-paprika" : "")} />
              <span className="flex-1">{item.label}</span>
              {active ? <span className="size-1.5 rounded-full bg-paprika" aria-hidden="true" /> : null}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 border-t border-sidebar-border p-3">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent/60 hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Back to Website
        </Link>
        <button
          type="button"
          onClick={() => logout("/")}
          className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-[13.5px] font-medium text-muted-foreground transition-colors hover:bg-red-50 hover:text-destructive"
        >
          <LogOut className="size-4" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Fixed desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-sidebar-border bg-sidebar lg:block">
        {sidebar}
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">
        {/* Compact top bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            {/* Mobile sidebar trigger */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="ghost" size="icon" aria-label="Open dashboard menu">
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[268px] bg-sidebar p-0">
                <SheetHeader className="sr-only">
                  <SheetTitle>Dashboard navigation</SheetTitle>
                </SheetHeader>
                {sidebar}
              </SheetContent>
            </Sheet>
            <p className="text-[13px] font-medium text-muted-foreground">{roleLabel} workspace</p>
          </div>

          <div className="flex items-center gap-1">
            <NotificationBell />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="ml-1 flex items-center gap-2 rounded-lg border border-border bg-card py-1 pr-2.5 pl-1 transition-colors hover:bg-muted"
                  aria-label="Open profile menu"
                >
                  <Avatar className="size-7">
                    {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
                    <AvatarFallback className="bg-espresso text-[11px] text-cream">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-32 truncate text-[13px] font-medium sm:block">
                    {user.name}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="font-normal">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  <p className="mt-1 text-[11px] font-medium tracking-wide text-paprika uppercase">
                    {roleLabel}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/">
                    <ArrowLeft /> Back to Website
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={() => logout("/")}>
                  <LogOut /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
