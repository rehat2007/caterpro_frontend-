import { redirect } from "next/navigation";
import { getServerSession, toAppUser } from "@/lib/session";
import { ROLE_HOME } from "@/lib/constants";

/** /dashboard simply forwards the user to the dashboard of their role. */
export default async function DashboardIndexPage() {
  const session = await getServerSession();
  if (!session) redirect("/login");

  const user = toAppUser(session);
  redirect(ROLE_HOME[user.role] ?? "/");
}
