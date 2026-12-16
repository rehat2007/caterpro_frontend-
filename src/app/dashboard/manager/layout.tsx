import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireRole, toAppUser } from "@/lib/session";

/** Server-side guard: only active, signed-in catering managers reach these pages. */
export default async function ManagerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireRole("manager");
  return (
    <DashboardShell role="manager" user={toAppUser(session)}>
      {children}
    </DashboardShell>
  );
}
