export type UserRole = "customer" | "manager" | "admin";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "in_progress"
  | "completed"
  | "rejected"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid";

export type TransactionStatus = "pending" | "paid" | "failed" | "refunded";

export type EventType =
  | "Wedding"
  | "Corporate"
  | "Birthday"
  | "Outdoor"
  | "Family Gathering"
  | "Other";

export type FoodCategory =
  | "Appetizer"
  | "Main Course"
  | "Dessert"
  | "Beverage"
  | "Snacks"
  | "Other";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  isActive: boolean;
  phone?: string | null;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image?: string;
  icon?: string;
  packageCount?: number;
}

export interface MenuItem {
  _id?: string;
  name: string;
  description: string;
  foodCategory: FoodCategory;
  image?: string;
}

export interface ManagerSummary {
  businessName: string;
  businessImage?: string;
  contactNumber?: string;
  address?: string;
  description?: string;
}

export interface CateringPackage {
  _id: string;
  name: string;
  description: string;
  category: Pick<Category, "_id" | "name" | "slug"> | null;
  image: string;
  gallery?: string[];
  pricePerPerson: number;
  minGuests: number;
  menuItems: MenuItem[];
  additionalInfo?: string;
  isPublished: boolean;
  isHidden?: boolean;
  isDeleted?: boolean;
  isFeatured?: boolean;
  ratingAvg: number;
  ratingCount: number;
  managerId?: string;
  manager?: ManagerSummary | null;
  createdAt: string;
  updatedAt: string;
}

export interface Testimonial {
  _id: string;
  customerName: string;
  customerImage: string;
  packageName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface BookingStatusHistoryEntry {
  status: BookingStatus;
  at: string;
  by?: string;
}

export interface Booking {
  _id: string;
  bookingCode: string;
  packageId: string;
  customerId: string;
  managerId: string;
  customerSnapshot?: { name: string; email: string; phone?: string };
  managerSnapshot?: { businessName: string; contactNumber?: string; address?: string };
  packageSnapshot: {
    name: string;
    image: string;
    pricePerPerson: number;
    minGuests: number;
    categoryName: string;
    menuItems: MenuItem[];
    additionalInfo?: string;
  };
  eventType: EventType;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialInstructions?: string;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  rejectionReason?: string;
  cancellationReason?: string;
  statusHistory?: BookingStatusHistoryEntry[];
  issue?: {
    isFlagged: boolean;
    reason: string;
    status: "none" | "open" | "resolved" | "dismissed";
    resolutionNote?: string;
    reportedAt?: string;
    resolvedAt?: string;
  };
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  _id: string;
  transactionId: string;
  bookingId: string;
  bookingCode?: string;
  packageName?: string;
  customerName?: string;
  amountBDT: number;
  chargedAmountUsd?: number;
  exchangeRate?: number;
  currency?: string;
  status: TransactionStatus;
  method?: string;
  failureReason?: string;
  paidAt?: string;
  createdAt: string;
}

export interface Review {
  _id: string;
  bookingId: string;
  rating: number;
  comment: string;
  customerName: string;
  customerImage?: string;
  packageName?: string;
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}
