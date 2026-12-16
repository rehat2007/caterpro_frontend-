"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Plus, Save, Trash2, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/shared/spinner";
import { ImageUploadField } from "@/components/shared/image-upload-field";
import { apiGet, apiPatch, apiPost, ApiError } from "@/lib/api";
import { FOOD_CATEGORIES } from "@/lib/constants";
import type { Category, CateringPackage, FoodCategory } from "@/types";

// Form fields are kept as strings for numbers (easy to validate + type in inputs).
const menuItemSchema = z.object({
  name: z.string().trim().min(2, "Item name must be at least 2 characters").max(80),
  description: z.string().trim().max(300, "Description must be at most 300 characters"),
  foodCategory: z.enum(FOOD_CATEGORIES),
  image: z.string().optional(),
});

const packageSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Package name must be at least 3 characters")
    .max(80, "Package name must be at most 80 characters"),
  description: z
    .string()
    .trim()
    .min(20, "Description must be at least 20 characters")
    .max(2000, "Description must be at most 2000 characters"),
  categoryId: z.string().min(1, "Please select a catering category"),
  image: z.string().min(1, "Please upload a package image"),
  pricePerPerson: z
    .string()
    .trim()
    .min(1, "Price per person is required")
    .refine((value) => /^\d+(\.\d{1,2})?$/.test(value) && Number(value) > 0, "Enter a valid price greater than 0"),
  minGuests: z
    .string()
    .trim()
    .min(1, "Minimum guests is required")
    .refine((value) => /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 5000, "Enter a whole number between 1 and 5000"),
  additionalInfo: z.string().trim().max(1000, "Additional information must be at most 1000 characters"),
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
  menuItems: z.array(menuItemSchema).min(1, "Add at least one menu item"),
});

type PackageFormValues = z.infer<typeof packageSchema>;

interface PackageFormProps {
  mode: "create" | "edit";
  packageId?: string;
  initialData?: CateringPackage;
  /** Which API to call: managers use /manager/packages, admins use /admin/packages. */
  apiBase?: "/manager/packages" | "/admin/packages";
  /** Where to go after saving (defaults to the manager packages list). */
  onSuccess?: () => void;
  onCancel?: () => void;
}

/**
 * Create / edit a catering package including its nested menu items.
 * Used by the manager dashboard AND the admin dashboard (same form, different API).
 */
export function PackageForm({
  mode,
  packageId,
  initialData,
  apiBase = "/manager/packages",
  onSuccess,
  onCancel,
}: PackageFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiGet<Category[]>("/categories").then((res) => res.data),
    staleTime: 5 * 60_000,
  });

  const defaultValues: PackageFormValues = {
    name: initialData?.name ?? "",
    description: initialData?.description ?? "",
    categoryId: initialData?.category?._id ?? "",
    image: initialData?.image ?? "",
    pricePerPerson: initialData ? String(initialData.pricePerPerson) : "",
    minGuests: initialData ? String(initialData.minGuests) : "50",
    additionalInfo: initialData?.additionalInfo ?? "",
    isPublished: initialData?.isPublished ?? true,
    isFeatured: initialData?.isFeatured ?? false,
    menuItems:
      initialData?.menuItems?.length
        ? initialData.menuItems.map((item) => ({
            name: item.name,
            description: item.description ?? "",
            foodCategory: item.foodCategory,
            image: item.image ?? "",
          }))
        : [{ name: "", description: "", foodCategory: "Main Course" as FoodCategory, image: "" }],
  };

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PackageFormValues>({
    resolver: zodResolver(packageSchema),
    defaultValues,
  });

  const { fields, append, remove } = useFieldArray({ control, name: "menuItems" });

  async function onSubmit(values: PackageFormValues) {
    setFormError(null);

    const payload = {
      name: values.name.trim(),
      description: values.description.trim(),
      categoryId: values.categoryId,
      image: values.image,
      pricePerPerson: Number(values.pricePerPerson),
      minGuests: Number(values.minGuests),
      additionalInfo: values.additionalInfo.trim(),
      isPublished: values.isPublished,
      isFeatured: values.isFeatured,
      menuItems: values.menuItems.map((item) => ({
        name: item.name.trim(),
        description: item.description.trim(),
        foodCategory: item.foodCategory,
        image: item.image ?? "",
      })),
    };

    try {
      if (mode === "create") {
        await apiPost(apiBase, payload);
        toast.success("Package created successfully!", { description: `“${payload.name}” is now part of your catalog.` });
      } else {
        await apiPatch(`${apiBase}/${packageId}`, payload);
        toast.success("Package updated successfully!");
      }

      queryClient.invalidateQueries({ queryKey: ["manager-packages"] });
      queryClient.invalidateQueries({ queryKey: ["admin-packages"] });
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      if (packageId) queryClient.invalidateQueries({ queryKey: ["package", packageId] });
      queryClient.invalidateQueries({ queryKey: ["manager-stats"] });

      if (onSuccess) onSuccess();
      else router.push("/dashboard/manager/packages");
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Could not save the package. Please try again.";
      setFormError(message);
      toast.error(message);
    }
  }

  const categories = categoriesQuery.data ?? [];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      {formError ? (
        <div role="alert" className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      {/* ------------------------------ Basic information ------------------------------ */}
      <Card className="gap-0 py-0">
        <CardHeader className="border-b border-border px-5 py-4">
          <CardTitle className="text-base">Basic Information</CardTitle>
          <CardDescription>What customers see first on your package card and details page.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 p-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="pkg-name">Package name</Label>
            <Input id="pkg-name" placeholder="e.g. Royal Wedding Kacchi Feast" aria-invalid={Boolean(errors.name)} {...register("name")} />
            {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pkg-category">Catering category</Label>
            <Controller
              control={control}
              name="categoryId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="pkg-category" className="w-full" aria-invalid={Boolean(errors.categoryId)}>
                    <SelectValue placeholder={categoriesQuery.isPending ? "Loading categories…" : "Select a category"} />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category._id} value={category._id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.categoryId ? <p className="text-xs text-destructive">{errors.categoryId.message}</p> : null}
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="pkg-description">Description</Label>
            <Textarea
              id="pkg-description"
              rows={4}
              placeholder="Describe the experience, the style of service and what makes this package special (min. 20 characters)..."
              aria-invalid={Boolean(errors.description)}
              {...register("description")}
            />
            {errors.description ? <p className="text-xs text-destructive">{errors.description.message}</p> : null}
          </div>

          <div className="space-y-1.5">
            <Label>Package image</Label>
            <Controller
              control={control}
              name="image"
              render={({ field }) => (
                <ImageUploadField value={field.value} onChange={field.onChange} folder="packages" label="Upload package image" />
              )}
            />
            {errors.image ? <p className="text-xs text-destructive">{errors.image.message}</p> : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pkg-additional">Additional information</Label>
            <Textarea
              id="pkg-additional"
              rows={5}
              placeholder="Delivery notes, serving staff, customisation options, advance booking notice..."
              {...register("additionalInfo")}
            />
            {errors.additionalInfo ? <p className="text-xs text-destructive">{errors.additionalInfo.message}</p> : null}
          </div>
        </CardContent>
      </Card>

      {/* ------------------------------ Pricing & settings ------------------------------ */}
      <Card className="gap-0 py-0">
        <CardHeader className="border-b border-border px-5 py-4">
          <CardTitle className="text-base">Pricing, Capacity & Visibility</CardTitle>
          <CardDescription>The price per person is fixed — it cannot be changed later for individual bookings.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 p-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="pkg-price">Price per person (BDT)</Label>
            <Input id="pkg-price" type="number" min={1} step="1" placeholder="e.g. 850" aria-invalid={Boolean(errors.pricePerPerson)} {...register("pricePerPerson")} />
            {errors.pricePerPerson ? <p className="text-xs text-destructive">{errors.pricePerPerson.message}</p> : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pkg-min-guests">Minimum guest count</Label>
            <Input id="pkg-min-guests" type="number" min={1} step="1" placeholder="e.g. 50" aria-invalid={Boolean(errors.minGuests)} {...register("minGuests")} />
            {errors.minGuests ? <p className="text-xs text-destructive">{errors.minGuests.message}</p> : null}
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background/60 p-4">
            <div>
              <p className="text-sm font-medium">Published (available for booking)</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Turn off to hide this package as a draft.</p>
            </div>
            <Controller
              control={control}
              name="isPublished"
              render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Published" />}
            />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background/60 p-4">
            <div>
              <p className="text-sm font-medium">Feature on home page</p>
              <p className="mt-0.5 text-xs text-muted-foreground">Featured packages appear in the “Featured Catering Packages” section.</p>
            </div>
            <Controller
              control={control}
              name="isFeatured"
              render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} aria-label="Featured" />}
            />
          </div>
        </CardContent>
      </Card>

      {/* ------------------------------ Menu items ------------------------------ */}
      <Card className="gap-0 py-0">
        <CardHeader className="flex flex-row items-center justify-between border-b border-border px-5 py-4">
          <div>
            <CardTitle className="text-base">Included Menu Items</CardTitle>
            <CardDescription>Each item is saved inside this package. Customers see every dish before booking.</CardDescription>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ name: "", description: "", foodCategory: "Main Course", image: "" })}
          >
            <Plus /> Add Item
          </Button>
        </CardHeader>
        <CardContent className="space-y-4 p-5">
          {typeof errors.menuItems?.message === "string" ? (
            <p className="text-xs text-destructive">{errors.menuItems.message}</p>
          ) : null}

          {fields.map((field, index) => {
            const itemErrors = errors.menuItems?.[index];
            return (
              <div key={field.id} className="rounded-2xl border border-border bg-background/50 p-4">
                <div className="flex items-start gap-4">
                  {/* Item image */}
                  <Controller
                    control={control}
                    name={`menuItems.${index}.image`}
                    render={({ field: imageField }) => (
                      <ImageUploadField
                        compact
                        folder="menu"
                        value={imageField.value || ""}
                        onChange={imageField.onChange}
                      />
                    )}
                  />

                  <div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor={`item-name-${index}`}>Item name</Label>
                      <Input
                        id={`item-name-${index}`}
                        placeholder="e.g. Mutton Kacchi Biryani"
                        aria-invalid={Boolean(itemErrors?.name)}
                        {...register(`menuItems.${index}.name`)}
                      />
                      {itemErrors?.name ? <p className="text-xs text-destructive">{itemErrors.name.message}</p> : null}
                    </div>

                    <div className="space-y-1.5">
                      <Label>Food category</Label>
                      <Controller
                        control={control}
                        name={`menuItems.${index}.foodCategory`}
                        render={({ field: catField }) => (
                          <Select value={catField.value} onValueChange={catField.onChange}>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {FOOD_CATEGORIES.map((category) => (
                                <SelectItem key={category} value={category}>
                                  {category}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor={`item-desc-${index}`}>
                        Short description <span className="font-normal text-muted-foreground">(optional)</span>
                      </Label>
                      <Input
                        id={`item-desc-${index}`}
                        placeholder="A one-line description of the dish"
                        {...register(`menuItems.${index}.description`)}
                      />
                      {itemErrors?.description ? (
                        <p className="text-xs text-destructive">{itemErrors.description.message}</p>
                      ) : null}
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                    disabled={fields.length === 1}
                    onClick={() => remove(index)}
                    aria-label={`Remove menu item ${index + 1}`}
                    title={fields.length === 1 ? "A package needs at least one menu item" : "Remove item"}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            );
          })}

          {fields.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-8 text-center text-sm text-muted-foreground">
              <UtensilsCrossed className="size-5" />
              No menu items yet — click “Add Item” to start building the menu.
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              {fields.length} menu {fields.length === 1 ? "item" : "items"} · at least 1 required
            </p>
          )}
        </CardContent>
      </Card>

      {/* ------------------------------ Submit bar ------------------------------ */}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          className="h-10 px-5"
          onClick={() => (onCancel ? onCancel() : router.push("/dashboard/manager/packages"))}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button type="submit" className="h-10 px-6" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Spinner /> Saving…
            </>
          ) : (
            <>
              <Save /> {mode === "create" ? "Create Package" : "Save Changes"}
            </>
          )}
        </Button>
      </div>

    </form>
  );
}
