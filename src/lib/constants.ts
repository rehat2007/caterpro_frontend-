import type {
  BookingStatus,
  EventType,
  FoodCategory,
  PaymentStatus,
  TransactionStatus,
  UserRole,
} from "@/types";

export const APP_NAME = "CaterPro";
export const APP_TAGLINE = "Catering Service Management Platform";

export const PUBLIC_NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const ROLE_HOME: Record<UserRole, string> = {
  customer: "/dashboard/customer",
  manager: "/dashboard/manager",
  admin: "/dashboard/admin",
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  in_progress: "In Progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

/** Tailwind badge classes per booking status (warm, readable palette). */
export const BOOKING_STATUS_CLASSES: Record<BookingStatus, string> = {
  pending: "border-amber-300 bg-amber-50 text-amber-800",
  confirmed: "border-sky-300 bg-sky-50 text-sky-800",
  preparing: "border-indigo-300 bg-indigo-50 text-indigo-800",
  in_progress: "border-orange-300 bg-orange-50 text-orange-800",
  completed: "border-emerald-300 bg-emerald-50 text-emerald-800",
  rejected: "border-red-300 bg-red-50 text-red-700",
  cancelled: "border-stone-300 bg-stone-100 text-stone-600",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
};

export const TRANSACTION_STATUS_LABELS: Record<TransactionStatus, string> = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

export const EVENT_TYPES: EventType[] = [
  "Wedding",
  "Corporate",
  "Birthday",
  "Outdoor",
  "Family Gathering",
  "Other",
];

export const FOOD_CATEGORIES: FoodCategory[] = [
  "Appetizer",
  "Main Course",
  "Dessert",
  "Beverage",
  "Snacks",
  "Other",
];

/** Price-per-person filter presets for /packages (BDT). */
export const PRICE_RANGES = [
  { label: "Under ৳500", minPrice: 0, maxPrice: 500 },
  { label: "৳500 – ৳1,000", minPrice: 500, maxPrice: 1000 },
  { label: "৳1,000 – ৳2,000", minPrice: 1000, maxPrice: 2000 },
  { label: "Above ৳2,000", minPrice: 2000, maxPrice: undefined },
] as const;

export const PACKAGE_SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
] as const;

export const DEFAULT_PAGE_SIZE = 9;
