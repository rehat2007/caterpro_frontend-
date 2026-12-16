import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { PersonalInfoForm } from "@/components/shared/personal-info-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getServerSession, toAppUser } from "@/lib/session";

export const metadata: Metadata = { title: "My Profile" };

/** /dashboard/customer/profile — personal info & avatar management. */
export default async function CustomerProfilePage() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  const user = toAppUser(session);

  return (
    <div>
      <PageHeader
        title="Profile Management"
        description="Keep your personal information up to date so catering managers can reach you about your events."
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="gap-0 py-0 lg:col-span-2">
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-base">Personal Information</CardTitle>
            <CardDescription>Update your name, phone number and profile photo.</CardDescription>
          </CardHeader>
          <CardContent className="p-5 sm:p-6">
            <PersonalInfoForm
              initial={{ name: user.name, email: user.email, phone: user.phone, image: user.image }}
            />
          </CardContent>
        </Card>

        <Card className="h-fit gap-0 py-0">
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-base">Account Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 p-5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Account type</span>
              <Badge className="border-0 bg-accent text-espresso hover:bg-accent">Customer</Badge>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Account status</span>
              <Badge className="border-0 bg-emerald-100 text-emerald-800 hover:bg-emerald-100">Active</Badge>
            </div>
            <div>
              <p className="text-muted-foreground">Email</p>
              <p className="mt-0.5 font-medium break-all">{user.email}</p>
            </div>
            <p className="rounded-xl bg-muted/70 p-3 text-xs leading-relaxed text-muted-foreground">
              Want to start offering catering services? Apply to become a Catering Partner from the
              “Become a Catering Partner” page — an admin will review your application.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
