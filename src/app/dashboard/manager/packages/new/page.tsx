import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { PackageForm } from "@/components/shared/package-form";

export const metadata: Metadata = { title: "Create Package" };

export default function NewPackagePage() {
  return (
    <div>
      <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3 text-muted-foreground">
        <Link href="/dashboard/manager/packages">
          <ArrowLeft /> Back to My Packages
        </Link>
      </Button>
      <PageHeader
        title="Create a Catering Package"
        description="Set a fixed price per person, describe the experience and build the menu items customers will see."
      />
      <PackageForm mode="create" />
    </div>
  );
}
