import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, type AuthSession } from "./auth";
import type { UserRole } from "@/types";

/** Shape of the signed-in user we pass to client components. */
export interface AppUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
  isActive: boolean;
  phone: string;
}

/** Read the Better Auth session on the server (cookies are first-party on this domain). */
export async function getServerSession(): Promise<AuthSession | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  return session ?? null;
}

/** Convert a Better Auth session user (with custom fields) into a plain object. */
export function toAppUser(session: AuthSession): AppUser {
  const user = session.user as unknown as {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    role?: string;
    isActive?: boolean;
    phone?: string | null;
  };

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    role: (user.role as UserRole) ?? "customer",
    isActive: user.isActive !== false,
    phone: user.phone ?? "",
  };
}

/**
 * Server-side route guard used by the three dashboard layouts.
 * - Not signed in         -> /login
 * - Wrong role            -> /unauthorized
 * - Deactivated manager   -> /unauthorized?reason=deactivated
 * Because the layout checks the cookie on every request, refreshing a private
 * route never logs the user out.
 */
export async function requireRole(role: UserRole): Promise<AuthSession> {
  const session = await getServerSession();
  if (!session) redirect("/login");

  const user = toAppUser(session);
  if (user.role !== role) redirect("/unauthorized");
  if (role === "manager" && !user.isActive) redirect("/unauthorized?reason=deactivated");

  return session;
}

/**
 * Only allow internal redirect targets ("/packages/abc").
 * Blocks open redirects such as "//evil.com" or "https://evil.com".
 */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next) return null;
  if (!next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}
