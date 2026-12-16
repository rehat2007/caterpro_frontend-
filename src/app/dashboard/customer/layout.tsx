import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireRole, toAppUser } from "@/lib/session";

/** Server-side guard: only signed-in customers reach these pages. */
export default async function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole("customer");
  return (
    <DashboardShell role="customer" user={toAppUser(session)}>
      {children}
    </DashboardShell>
  );
}
