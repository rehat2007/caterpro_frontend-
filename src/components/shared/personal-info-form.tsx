"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Camera, Save } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/shared/spinner";
import { apiPatch, apiUploadImage, ApiError } from "@/lib/api";
import { getInitials } from "@/lib/format";

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be at most 60 characters"),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?880|0)1[3-9]\d{8}$/, "Enter a valid Bangladeshi phone number")
    .or(z.literal("")),
});

type Values = z.infer<typeof schema>;

interface PersonalInfoFormProps {
  initial: {
    name: string;
    email: string;
    phone: string;
    image: string | null;
  };
}

/**
 * Personal profile form (name, phone, profile photo) shared by the customer and
 * manager profile pages. Updates through PATCH /api/profile on the backend.
 */
export function PersonalInfoForm({ initial }: PersonalInfoFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<string | null>(initial.image);
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: initial.name, phone: initial.phone ?? "" },
  });

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow selecting the same file again
    if (!file) return;

    setUploading(true);
    try {
      const response = await apiUploadImage<{ url: string }>(file, "avatars");
      setImage(response.data.url);
      toast.success("Photo uploaded. Don't forget to save your profile.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Photo upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(values: Values) {
    try {
      await apiPatch("/profile", {
        name: values.name.trim(),
        phone: values.phone.trim(),
        image: image ?? "",
      });
      toast.success("Profile updated successfully.");
      router.refresh(); // refresh server-rendered session (navbar / header name & avatar)
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update your profile.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {/* Avatar */}
      <div className="flex flex-wrap items-center gap-4">
        <Avatar className="size-20 border border-border">
          {image ? <AvatarImage src={image} alt={initial.name} /> : null}
          <AvatarFallback className="bg-espresso text-xl text-cream">
            {getInitials(initial.name)}
          </AvatarFallback>
        </Avatar>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleImageChange}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Spinner /> : <Camera />} Change photo
          </Button>
          <p className="mt-1.5 text-xs text-muted-foreground">JPG, PNG or WebP · up to 5 MB</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="profile-name">Full name</Label>
          <Input id="profile-name" aria-invalid={Boolean(errors.name)} {...register("name")} />
          {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-email">Email address</Label>
          <Input id="profile-email" value={initial.email} disabled className="bg-muted/60" />
          <p className="text-xs text-muted-foreground">Your email is used to sign in and cannot be changed here.</p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-phone">Phone number</Label>
          <Input
            id="profile-phone"
            type="tel"
            placeholder="01712345678"
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
          />
          {errors.phone ? <p className="text-xs text-destructive">{errors.phone.message}</p> : null}
        </div>
      </div>

      <Button type="submit" className="h-10 px-5" disabled={isSubmitting || uploading}>
        {isSubmitting ? (
          <>
            <Spinner /> Saving…
          </>
        ) : (
          <>
            <Save /> Save changes
          </>
        )}
      </Button>
    </form>
  );
}
