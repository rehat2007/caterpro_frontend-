import type { UserRole } from "@/types";

/** Shape of the signed-in user we pass from server layouts to client components. */
export interface AppUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
  isActive: boolean;
  phone: string;
}

/**
 * Only allow internal redirect targets ("/packages/abc").
 * Blocks open redirects such as "//evil.com" or "https://evil.com".
 * (Client-safe helper — no server-only imports.)
 */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next) return null;
  if (!next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}
