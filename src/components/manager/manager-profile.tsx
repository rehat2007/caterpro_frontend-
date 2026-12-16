"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Save, Store } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/dashboard/page-header";
import { ErrorState } from "@/components/shared/error-state";
import { ImageUploadField } from "@/components/shared/image-upload-field";
import { PersonalInfoForm } from "@/components/shared/personal-info-form";
import { Spinner } from "@/components/shared/spinner";
import { apiGet, apiPut, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/format";

interface ManagerProfileData {
  personal: { id: string; name: string; email: string; phone: string; image: string | null };
  business: {
    businessName: string;
    description: string;
    contactNumber: string;
    address: string;
    businessImage: string;
  } | null;
}

const businessSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters")
    .max(80, "Business name must be at most 80 characters"),
  description: z.string().trim().max(1000, "Description must be at most 1000 characters"),
  contactNumber: z.string().trim().max(30, "Contact number must be at most 30 characters"),
  address: z.string().trim().max(250, "Address must be at most 250 characters"),
});

type BusinessValues = z.infer<typeof businessSchema>;

/** Manager profile page: business information + personal information. */
export function ManagerProfile() {
  const profileQuery = useQuery({
    queryKey: ["manager-profile"],
    queryFn: () => apiGet<ManagerProfileData>("/manager/profile").then((res) => res.data),
  });

  if (profileQuery.isPending) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-80 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    );
  }

  if (profileQuery.isError || !profileQuery.data) {
    return <ErrorState title="Couldn't load your profile" onRetry={() => profileQuery.refetch()} />;
  }

  const { business, personal } = profileQuery.data;

  return (
    <div>
      <PageHeader
        title="Business Profile"
        description="This information is shown to customers on your packages and booking pages."
      />

      <div className="space-y-6">
        <BusinessInfoForm initial={business} />

        <Card className="gap-0 py-0">
          <CardHeader className="border-b border-border px-5 py-4">
            <CardTitle className="text-base">Personal Information</CardTitle>
            <CardDescription>Your name, phone number and profile photo on the CaterPro account.</CardDescription>
          </CardHeader>
          <CardContent className="p-5 sm:p-6">
            <PersonalInfoForm initial={personal} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/** Business details form (upserts the manager's business profile through PUT /manager/profile). */
function BusinessInfoForm({ initial }: { initial: ManagerProfileData["business"] }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [businessImage, setBusinessImage] = useState(initial?.businessImage ?? "");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<BusinessValues>({
    resolver: zodResolver(businessSchema),
    defaultValues: {
      businessName: initial?.businessName ?? "",
      description: initial?.description ?? "",
      contactNumber: initial?.contactNumber ?? "",
      address: initial?.address ?? "",
    },
  });

  async function onSubmit(values: BusinessValues) {
    try {
      await apiPut("/manager/profile", {
        businessName: values.businessName.trim(),
        description: values.description.trim(),
        contactNumber: values.contactNumber.trim(),
        address: values.address.trim(),
        businessImage,
      });
      toast.success("Business profile updated successfully.");
      queryClient.invalidateQueries({ queryKey: ["manager-profile"] });
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update your business profile.");
    }
  }

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b border-border px-5 py-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <Store className="size-4 text-saffron" /> Business Information
        </CardTitle>
        <CardDescription>
          {initial
            ? `Last updated details are shown to customers browsing your packages.`
            : "Complete your business profile so customers know who they are booking with."}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-5 sm:p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="businessName">Business name</Label>
              <Input id="businessName" placeholder="e.g. Royal Spice Caterers" aria-invalid={Boolean(errors.businessName)} {...register("businessName")} />
              {errors.businessName ? <p className="text-xs text-destructive">{errors.businessName.message}</p> : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contactNumber">Contact number</Label>
              <Input id="contactNumber" type="tel" placeholder="e.g. 01711223344" aria-invalid={Boolean(errors.contactNumber)} {...register("contactNumber")} />
              {errors.contactNumber ? <p className="text-xs text-destructive">{errors.contactNumber.message}</p> : null}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="address">Business address</Label>
              <Input id="address" placeholder="e.g. House 42, Road 11, Banani, Dhaka" aria-invalid={Boolean(errors.address)} {...register("address")} />
              {errors.address ? <p className="text-xs text-destructive">{errors.address.message}</p> : null}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="businessDescription">About your business</Label>
              <Textarea
                id="businessDescription"
                rows={4}
                placeholder="Tell customers about your story, specialties and service style..."
                aria-invalid={Boolean(errors.description)}
                {...register("description")}
              />
              {errors.description ? <p className="text-xs text-destructive">{errors.description.message}</p> : null}
            </div>

            <div className="space-y-1.5">
              <Label>Business image</Label>
              <ImageUploadField value={businessImage} onChange={setBusinessImage} folder="avatars" label="Upload business image" />
            </div>
          </div>

          <Button type="submit" className="h-10 px-5" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Spinner /> Saving…
              </>
            ) : (
              <>
                <Save /> Save business information
              </>
            )}
          </Button>
          {initial ? (
            <p className="text-xs text-muted-foreground">Member since {formatDate(new Date(), "yyyy")}</p>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}
