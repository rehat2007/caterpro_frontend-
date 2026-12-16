"use client";

import { useState } from "react";
import Image from "next/image";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Briefcase,
  Cake,
  Heart,
  PartyPopper,
  Pencil,
  Plus,
  Tags,
  Trash2,
  Trees,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ImageUploadField } from "@/components/shared/image-upload-field";
import { Spinner } from "@/components/shared/spinner";
import { apiDelete, apiGet, apiPatch, apiPost, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

const ICON_OPTIONS: { name: string; icon: LucideIcon }[] = [
  { name: "UtensilsCrossed", icon: UtensilsCrossed },
  { name: "Heart", icon: Heart },
  { name: "Briefcase", icon: Briefcase },
  { name: "Cake", icon: Cake },
  { name: "Trees", icon: Trees },
  { name: "Users", icon: Users },
  { name: "PartyPopper", icon: PartyPopper },
];

function getCategoryIcon(name?: string): LucideIcon {
  return ICON_OPTIONS.find((option) => option.name === name)?.icon ?? UtensilsCrossed;
}

const EMPTY_FORM = { name: "", description: "", image: "", icon: "UtensilsCrossed" };

/** Admin "Manage Catering Categories": full CRUD with image + icon picker. */
export function AdminCategories() {
  const queryClient = useQueryClient();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ["admin-categories"],
    queryFn: () => apiGet<Category[]>("/admin/categories").then((res) => res.data),
  });
  const categories = categoriesQuery.data ?? [];

  function openCreate() {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setDialogOpen(true);
  }

  function openEdit(category: Category) {
    setEditing(category);
    setForm({
      name: category.name,
      description: category.description ?? "",
      image: category.image ?? "",
      icon: category.icon ?? "UtensilsCrossed",
    });
    setFormError(null);
    setDialogOpen(true);
  }

  function refresh() {
    queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
    queryClient.invalidateQueries({ queryKey: ["categories"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    if (form.name.trim().length < 2) {
      setFormError("Category name must be at least 2 characters.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        image: form.image,
        icon: form.icon,
      };
      if (editing) {
        await apiPatch(`/admin/categories/${editing._id}`, payload);
        toast.success("Category updated");
      } else {
        await apiPost("/admin/categories", payload);
        toast.success("Category created", { description: `“${payload.name}” is now available for packages and on the home page.` });
      }
      setDialogOpen(false);
      refresh();
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Could not save the category.");
    } finally {
      setSaving(false);
    }
  }

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiDelete<{ message: string }>(`/admin/categories/${id}`),
    onSuccess: (res) => {
      toast.success(res.data.message || "Category deleted");
      setDeleteTarget(null);
      refresh();
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "Could not delete the category.");
      setDeleteTarget(null);
    },
  });

  return (
    <div>
      <PageHeader
        title="Manage Catering Categories"
        description="Categories power the catalog filters and the “Popular Catering Categories” section on the home page."
        action={
          <Button onClick={openCreate}>
            <Plus /> Add Category
          </Button>
        }
      />

      {categoriesQuery.isPending ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-64 w-full rounded-xl" />)}
        </div>
      ) : categoriesQuery.isError ? (
        <ErrorState title="Couldn't load categories" onRetry={() => categoriesQuery.refetch()} />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="No categories yet"
          description="Create your first catering category so managers can publish packages under it."
          action={<Button onClick={openCreate}><Plus /> Add Category</Button>}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => {
            const Icon = getCategoryIcon(category.icon);
            return (
              <Card key={category._id} className="gap-0 overflow-hidden py-0">
                <div className="relative aspect-[16/9] overflow-hidden bg-espresso">
                  {category.image ? (
                    <Image src={category.image} alt={category.name} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover opacity-80" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-accent text-saffron">
                      <Icon className="size-10" />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 flex size-9 items-center justify-center rounded-xl bg-cream/90 text-espresso shadow-sm">
                    <Icon className="size-4.5" />
                  </span>
                </div>
                <CardContent className="space-y-2 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-heading text-lg font-semibold">{category.name}</h3>
                    <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-espresso">
                      {category.packageCount ?? 0} {(category.packageCount ?? 0) === 1 ? "package" : "packages"}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">/{category.slug}</p>
                  <p className="line-clamp-2 min-h-[2.5rem] text-sm text-muted-foreground">
                    {category.description || "No description provided."}
                  </p>
                  <div className="flex gap-2 border-t border-border pt-3">
                    <Button variant="outline" size="sm" onClick={() => openEdit(category)}>
                      <Pencil /> Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-auto text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(category)}
                    >
                      <Trash2 /> Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open && !saving) setDialogOpen(false); }}>
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">{editing ? "Edit Category" : "Add Category"}</DialogTitle>
            <DialogDescription>
              {editing ? "Update the category details. The URL slug updates automatically when the name changes." : "New categories appear in catalog filters and on the home page right away."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Category name</Label>
              <Input id="cat-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Dessert & Sweets Catering" required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cat-description">Description</Label>
              <Textarea id="cat-description" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="A short description shown on category cards..." />
            </div>

            <div className="space-y-2">
              <Label>Category image</Label>
              <ImageUploadField value={form.image} onChange={(url) => setForm({ ...form, image: url })} folder="categories" label="Upload category image" />
            </div>

            <div className="space-y-2">
              <Label>Card icon</Label>
              <div className="flex flex-wrap gap-2">
                {ICON_OPTIONS.map(({ name, icon: Icon }) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setForm({ ...form, icon: name })}
                    aria-label={name}
                    title={name}
                    className={cn(
                      "flex size-10 items-center justify-center rounded-xl border transition-colors",
                      form.icon === name
                        ? "border-espresso bg-espresso text-cream"
                        : "border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                    )}
                  >
                    <Icon className="size-4.5" />
                  </button>
                ))}
              </div>
            </div>

            {formError ? (
              <p role="alert" className="rounded-lg border border-destructive/25 bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>
            ) : null}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>Cancel</Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Spinner /> : editing ? <Pencil /> : <Plus />} {editing ? "Save Changes" : "Create Category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{deleteTarget?.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the category from the platform. Categories that are still used by packages cannot be
              deleted — reassign those packages to another category first.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              disabled={deleteMutation.isPending}
              onClick={(event) => {
                event.preventDefault();
                if (deleteTarget) deleteMutation.mutate(deleteTarget._id);
              }}
            >
              {deleteMutation.isPending ? <Spinner /> : <Trash2 />} Delete Category
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
