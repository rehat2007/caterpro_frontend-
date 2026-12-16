import {
  CalendarCheck2,
  CalendarDays,
  ClipboardList,
  Heart,
  LayoutDashboard,
  Package,
  ReceiptText,
  Tags,
  UserRound,
  Users,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { UserRole } from "@/types";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

/**
 * Sidebar navigation per role.
 * `exact` links (the overview) only highlight when the path matches exactly.
 */
export const DASHBOARD_NAV: Record<UserRole, DashboardNavItem[]> = {
  customer: [
    { label: "Overview", href: "/dashboard/customer", icon: LayoutDashboard },
    { label: "Explore Packages", href: "/dashboard/customer/packages", icon: UtensilsCrossed },
    { label: "My Bookings", href: "/dashboard/customer/bookings", icon: CalendarCheck2 },
    { label: "Saved Packages", href: "/dashboard/customer/wishlist", icon: Heart },
    { label: "Profile", href: "/dashboard/customer/profile", icon: UserRound },
  ],
  manager: [
    { label: "Overview", href: "/dashboard/manager", icon: LayoutDashboard },
    { label: "My Packages", href: "/dashboard/manager/packages", icon: Package },
    { label: "Booking Requests", href: "/dashboard/manager/bookings", icon: ClipboardList },
    { label: "Confirmed Events", href: "/dashboard/manager/events", icon: CalendarCheck2 },
    { label: "Event Calendar", href: "/dashboard/manager/calendar", icon: CalendarDays },
    { label: "Payments", href: "/dashboard/manager/payments", icon: Wallet },
    { label: "Business Profile", href: "/dashboard/manager/profile", icon: UserRound },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Managers", href: "/dashboard/admin/managers", icon: Users },
    { label: "Customers", href: "/dashboard/admin/customers", icon: UserRound },
    { label: "Packages", href: "/dashboard/admin/packages", icon: Package },
    { label: "Categories", href: "/dashboard/admin/categories", icon: Tags },
    { label: "Bookings", href: "/dashboard/admin/bookings", icon: CalendarCheck2 },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: ReceiptText },
  ],
};

export const ROLE_LABELS: Record<UserRole, string> = {
  customer: "Customer",
  manager: "Catering Manager",
  admin: "Administrator",
};
