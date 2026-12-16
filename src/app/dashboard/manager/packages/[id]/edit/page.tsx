import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { EditPackage } from "@/components/manager/edit-package";

export const metadata: Metadata = { title: "Edit Package" };

export default async function EditPackagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <div>
      <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3 text-muted-foreground">
        <Link href="/dashboard/manager/packages">
          <ArrowLeft /> Back to My Packages
        </Link>
      </Button>
      <PageHeader
        title="Edit Catering Package"
        description="Update pricing, availability, images and the included menu items. Existing bookings keep their original snapshot."
      />
      <EditPackage id={id} />
    </div>
  );
}
