"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/shared/spinner";
import { PackageForm } from "@/components/shared/package-form";
import { apiGet } from "@/lib/api";
import type { CateringPackage } from "@/types";

/** Loads the package then renders the shared PackageForm in edit mode. */
export function EditPackage({ id }: { id: string }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ["package", id],
    queryFn: () => apiGet<CateringPackage>(`/packages/${id}`).then((res) => res.data),
    retry: false,
  });

  if (isPending) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="size-6 text-saffron" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="font-heading text-2xl font-semibold">Package not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This package doesn&apos;t exist, was removed, or belongs to another catering partner.
        </p>
        <Button asChild className="mt-5">
          <Link href="/dashboard/manager/packages">
            <ArrowLeft /> Back to My Packages
          </Link>
        </Button>
      </div>
    );
  }

  return <PackageForm mode="edit" packageId={id} initialData={data} />;
}
