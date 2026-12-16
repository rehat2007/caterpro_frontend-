"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Pencil, Plus, Search, Trash2, UtensilsCrossed } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";
import { StarRating } from "@/components/shared/star-rating";
import { Spinner } from "@/components/shared/spinner";
import { apiDelete, apiGet, apiPatch, ApiError, type PaginationMeta } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { CateringPackage, Category } from "@/types";

/** Manager "My Packages" page: search/filter, publish toggle, view menu, edit, delete. */
export function ManagerPackages() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 400);
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [menuPackage, setMenuPackage] = useState<CateringPackage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CateringPackage | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiGet<Category[]>("/categories").then((res) => res.data),
    staleTime: 5 * 60_000,
  });
  const categories = categoriesQuery.data ?? [];

  const queryString = [
    `page=${page}`,
    "limit=9",
    debouncedSearch.trim() ? `search=${encodeURIComponent(debouncedSearch.trim())}` : "",
    category !== "all" ? `category=${category}` : "",
    status !== "all" ? `status=${status}` : "",
  ]
    .filter(Boolean)
    .join("&");

  const packagesQuery = useQuery({
    queryKey: ["manager-packages", queryString],
    queryFn: () =>
      apiGet<CateringPackage[]>(`/manager/packages?${queryString}`).then((res) => ({
        items: res.data,
        meta: res.meta as PaginationMeta | undefined,
      })),
    placeholderData: keepPreviousData,
  });

  const packages = packagesQuery.data?.items ?? [];
  const meta = packagesQuery.data?.meta;

  // ---- Publish / unpublish ----
  const publishMutation = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      apiPatch(`/manager/packages/${id}/publish`, { isPublished }),
    onSuccess: (_res, variables) => {
      toast.success(variables.isPublished ? "Package published — customers can book it now." : "Package unpublished (saved as draft).");
      queryClient.invalidateQueries({ queryKey: ["manager-packages"] });
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      queryClient.invalidateQueries({ queryKey: ["manager-stats"] });
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "Could not update the package status.");
    },
  });

  // ---- Delete (archives automatically if bookings exist) ----
  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiDelete<{ archived: boolean; message: string }>(`/manager/packages/${id}`),
    onSuccess: (res) => {
      toast.success(res.data.archived ? "Package archived" : "Package deleted", {
        description: res.data.message,
      });
      setDeleteTarget(null);
      queryClient.invalidateQueries({ queryKey: ["manager-packages"] });
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      queryClient.invalidateQueries({ queryKey: ["manager-stats"] });
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "Could not delete the package.");
    },
  });

  const hasFilters = Boolean(search.trim() || category !== "all" || status !== "all");

  return (
    <div>
      <PageHeader
        title="Manage Catering Packages"
        description="Create packages with their included menu items, control availability and keep your menus up to date."
        action={
          <Button asChild>
            <Link href="/dashboard/manager/packages/new">
              <Plus /> Create Package
            </Link>
          </Button>
        }
      />

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search your packages by name..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className="h-10 bg-card pl-9"
          />
        </div>
        <Select value={category} onValueChange={(value) => { setCategory(value); setPage(1); }}>
          <SelectTrigger className="h-10 w-full bg-card sm:w-[200px]" aria-label="Filter by category">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat._id} value={cat.slug}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={(value) => { setStatus(value); setPage(1); }}>
          <SelectTrigger className="h-10 w-full bg-card sm:w-[160px]" aria-label="Filter by status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* States */}
      {packagesQuery.isPending ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-2xl border border-border bg-card">
              <Skeleton className="aspect-[16/10] w-full rounded-none" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : packagesQuery.isError ? (
        <ErrorState title="Couldn't load your packages" onRetry={() => packagesQuery.refetch()} />
      ) : packages.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title={hasFilters ? "No packages match your filters" : "You haven't created any packages yet"}
          description={
            hasFilters
              ? "Try a different search term or clear the filters to see all your packages."
              : "Create your first catering package with its menu items — it will appear on the public catalog right away."
          }
          action={
            hasFilters ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                  setStatus("all");
                }}
              >
                Clear filters
              </Button>
            ) : (
              <Button asChild>
                <Link href="/dashboard/manager/packages/new">
                  <Plus /> Create Package
                </Link>
              </Button>
            )
          }
        />
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {packages.map((pkg) => (
              <article key={pkg._id} className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                <div className="relative aspect-[16/10] overflow-hidden bg-muted">
                  <Image
                    src={pkg.image}
                    alt={pkg.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                  {pkg.category ? (
                    <Badge className="absolute top-3 left-3 border-0 bg-espresso/90 text-cream hover:bg-espresso">
                      {pkg.category.name}
                    </Badge>
                  ) : null}
                  <Badge
                    className={
                      pkg.isPublished
                        ? "absolute top-3 right-3 border-0 bg-emerald-600 text-white hover:bg-emerald-600"
                        : "absolute top-3 right-3 border-0 bg-stone-600 text-white hover:bg-stone-600"
                    }
                  >
                    {pkg.isPublished ? "Published" : "Draft"}
                  </Badge>
                  {pkg.isHidden ? (
                    <Badge className="absolute bottom-3 left-3 border-0 bg-red-600 text-white hover:bg-red-600">
                      Hidden by admin
                    </Badge>
                  ) : null}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="line-clamp-1 font-heading text-lg font-semibold">{pkg.name}</h3>
                    {pkg.ratingCount > 0 ? <StarRating value={pkg.ratingAvg} showValue className="shrink-0 pt-1" /> : null}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    <span className="font-heading text-lg font-semibold text-espresso">{formatBDT(pkg.pricePerPerson)}</span> / person
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Min. {pkg.minGuests} guests · {pkg.menuItems.length} menu {pkg.menuItems.length === 1 ? "item" : "items"}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-border bg-background/60 px-3 py-2">
                    <span className="text-xs font-medium">
                      {pkg.isPublished ? "Available for booking" : "Hidden as draft"}
                    </span>
                    <Switch
                      checked={pkg.isPublished}
                      disabled={publishMutation.isPending}
                      onCheckedChange={(checked) => publishMutation.mutate({ id: pkg._id, isPublished: checked })}
                      aria-label={`Toggle publishing for ${pkg.name}`}
                    />
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                    <Button type="button" variant="outline" size="sm" onClick={() => setMenuPackage(pkg)}>
                      <Eye /> View Menu
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/dashboard/manager/packages/${pkg._id}/edit`}>
                        <Pencil /> Edit
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="ml-auto text-destructive hover:text-destructive"
                      onClick={() => setDeleteTarget(pkg)}
                    >
                      <Trash2 /> Delete
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {meta && meta.totalPages > 1 ? (
            <Pagination className="mt-10" page={page} totalPages={meta.totalPages} onPageChange={setPage} />
          ) : null}
        </>
      )}

      {/* View menu dialog */}
      <Dialog open={Boolean(menuPackage)} onOpenChange={(open) => !open && setMenuPackage(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">{menuPackage?.name}</DialogTitle>
            <DialogDescription>
              Included menu items ({menuPackage?.menuItems.length ?? 0}) · {menuPackage ? formatBDT(menuPackage.pricePerPerson) : ""} per person
            </DialogDescription>
          </DialogHeader>
          <ul className="space-y-2">
            {menuPackage?.menuItems.map((item) => (
              <li key={item._id ?? item.name} className="rounded-xl border border-border bg-background/60 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">{item.name}</span>
                  <Badge variant="outline" className="px-1.5 py-0 text-[10px] text-muted-foreground">
                    {item.foodCategory}
                  </Badge>
                </div>
                {item.description ? (
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
                ) : null}
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={Boolean(deleteTarget)} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{deleteTarget?.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              If customers have already booked this package, it will be <strong>archived</strong> instead of
              deleted — it disappears from the catalog, but your booking history stays intact. Packages without
              any bookings are removed permanently. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Keep Package</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              disabled={deleteMutation.isPending}
              onClick={(event) => {
                event.preventDefault();
                if (deleteTarget) deleteMutation.mutate(deleteTarget._id);
              }}
            >
              {deleteMutation.isPending ? <Spinner /> : <Trash2 />} Delete Package
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
