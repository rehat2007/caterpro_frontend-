import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireRole, toAppUser } from "@/lib/session";

/** Server-side guard: only signed-in administrators reach these pages. */
export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole("admin");
  return (
    <DashboardShell role="admin" user={toAppUser(session)}>
      {children}
    </DashboardShell>
  );
}
