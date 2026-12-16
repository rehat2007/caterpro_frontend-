"use client";

import { useState } from "react";
import Image from "next/image";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, Pencil, RotateCcw, Search, ShieldAlert, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";
import { Spinner } from "@/components/shared/spinner";
import { StarRating } from "@/components/shared/star-rating";
import { PackageForm } from "@/components/shared/package-form";
import { apiDelete, apiGet, apiPatch, ApiError, type PaginationMeta } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { Category, CateringPackage, ManagerSummary } from "@/types";

interface AdminPackage extends Omit<CateringPackage, "manager"> {
  manager:
    | (ManagerSummary & { ownerName?: string; email?: string; role?: string; isActive?: boolean })
    | null;
}

const VISIBILITY_OPTIONS = [
  { value: "all", label: "Active packages (not removed)" },
  { value: "live", label: "Live (published & visible)" },
  { value: "hidden", label: "Hidden by admin" },
  { value: "draft", label: "Draft (unpublished by manager)" },
  { value: "removed", label: "Removed from platform" },
];

function visibilityBadges(pkg: AdminPackage) {
  if (pkg.isDeleted) {
    return <Badge className="border-0 bg-red-100 text-red-700 hover:bg-red-100">Removed</Badge>;
  }
  const badges = [];
  if (pkg.isHidden) badges.push(<Badge key="h" className="border-0 bg-red-600 text-white hover:bg-red-600">Hidden</Badge>);
  if (!pkg.isPublished) badges.push(<Badge key="d" className="border-0 bg-stone-500 text-white hover:bg-stone-500">Draft</Badge>);
  if (pkg.isPublished && !pkg.isHidden) badges.push(<Badge key="l" className="border-0 bg-emerald-100 text-emerald-800 hover:bg-emerald-100">Live</Badge>);
  if (pkg.isFeatured && !pkg.isHidden && pkg.isPublished) badges.push(<Badge key="f" className="border-0 bg-saffron text-espresso hover:bg-saffron">Featured</Badge>);
  return <div className="flex flex-wrap gap-1">{badges}</div>;
}

/** Admin "Manage Catering Packages": search/filter all packages, view, edit, hide/show, remove. */
export function AdminPackages() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 400);
  const [category, setCategory] = useState("all");
  const [visibility, setVisibility] = useState("all");
  const [page, setPage] = useState(1);

  const [viewTarget, setViewTarget] = useState<AdminPackage | null>(null);
  const [editTarget, setEditTarget] = useState<AdminPackage | null>(null);
  const [removeTarget, setRemoveTarget] = useState<AdminPackage | null>(null);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiGet<Category[]>("/categories").then((res) => res.data),
    staleTime: 5 * 60_000,
  });

  const queryString = [
    `page=${page}`,
    "limit=8",
    debouncedSearch.trim() ? `search=${encodeURIComponent(debouncedSearch.trim())}` : "",
    category !== "all" ? `category=${category}` : "",
    visibility !== "all" ? `visibility=${visibility}` : "",
  ]
    .filter(Boolean)
    .join("&");

  const packagesQuery = useQuery({
    queryKey: ["admin-packages", queryString],
    queryFn: () =>
      apiGet<AdminPackage[]>(`/admin/packages?${queryString}`).then((res) => ({
        items: res.data,
        meta: res.meta as PaginationMeta | undefined,
      })),
    placeholderData: keepPreviousData,
  });
  const packages = packagesQuery.data?.items ?? [];
  const meta = packagesQuery.data?.meta;
  const hasFilters = Boolean(search.trim() || category !== "all" || visibility !== "all");

  const visibilityMutation = useMutation({
    mutationFn: ({ id, isHidden }: { id: string; isHidden: boolean }) =>
      apiPatch(`/admin/packages/${id}/visibility`, { isHidden }),
    onSuccess: (_res, variables) => {
      toast.success(variables.isHidden ? "Package hidden from customers" : "Package is visible again");
      queryClient.invalidateQueries({ queryKey: ["admin-packages"] });
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Could not update visibility."),
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => apiDelete<{ message: string }>(`/admin/packages/${id}`),
    onSuccess: (res) => {
      toast.success("Package removed", { description: res.data.message });
      setRemoveTarget(null);
      queryClient.invalidateQueries({ queryKey: ["admin-packages"] });
      queryClient.invalidateQueries({ queryKey: ["packages"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
    onError: (error) => toast.error(error instanceof ApiError ? error.message : "Could not remove the package."),
  });

  function clearFilters() {
    setSearch("");
    setCategory("all");
    setVisibility("all");
  }

  return (
    <div>
      <PageHeader
        title="Manage Catering Packages"
        description="View every package across the platform, search and filter them, update details, control visibility and remove inappropriate listings."
      />

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search packages by name..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className="h-10 bg-card pl-9"
          />
        </div>
        <Select value={category} onValueChange={(value) => { setCategory(value); setPage(1); }}>
          <SelectTrigger className="h-10 w-full bg-card lg:w-[200px]" aria-label="Filter by category">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {(categoriesQuery.data ?? []).map((cat) => (
              <SelectItem key={cat._id} value={cat.slug}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={visibility} onValueChange={(value) => { setVisibility(value); setPage(1); }}>
          <SelectTrigger className="h-10 w-full bg-card lg:w-[230px]" aria-label="Filter by visibility">
            <SelectValue placeholder="Visibility" />
          </SelectTrigger>
          <SelectContent>
            {VISIBILITY_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilters ? (
          <Button variant="ghost" className="h-10" onClick={clearFilters}>
            <RotateCcw /> Clear
          </Button>
        ) : null}
      </div>

      <Card className="gap-0 py-0">
        <CardHeader className="border-b border-border px-5 py-4">
          <CardTitle className="text-base">
            {packagesQuery.data ? `${meta?.total ?? 0} package${(meta?.total ?? 0) === 1 ? "" : "s"} found` : "Packages"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {packagesQuery.isPending ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : packagesQuery.isError ? (
            <div className="p-5"><ErrorState title="Couldn't load packages" onRetry={() => packagesQuery.refetch()} /></div>
          ) : packages.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={ShieldAlert}
                title="No packages match these filters"
                description="Try a different search term, category or visibility filter."
                action={hasFilters ? <Button variant="outline" onClick={clearFilters}>Clear filters</Button> : undefined}
                className="border-0 bg-transparent"
              />
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto xl:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-5">Package</TableHead>
                      <TableHead>Catering Manager</TableHead>
                      <TableHead className="text-right">Price / Person</TableHead>
                      <TableHead>Min Guests</TableHead>
                      <TableHead>Visibility</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead className="pr-5 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {packages.map((pkg) => (
                      <TableRow key={pkg._id}>
                        <TableCell className="pl-5">
                          <div className="flex items-center gap-3">
                            <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                              <Image src={pkg.image} alt="" fill sizes="64px" className="object-cover" />
                            </div>
                            <div className="min-w-0">
                              <p className="max-w-[200px] truncate font-medium">{pkg.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {pkg.category?.name ?? "Uncategorised"} · {pkg.menuItems.length} items
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="max-w-[160px] truncate text-sm">{pkg.manager?.businessName ?? "—"}</p>
                          <p className="max-w-[160px] truncate text-xs text-muted-foreground">
                            {pkg.manager?.email ?? ""}
                            {pkg.manager?.isActive === false ? " · inactive" : ""}
                          </p>
                        </TableCell>
                        <TableCell className="text-right font-medium whitespace-nowrap">{formatBDT(pkg.pricePerPerson)}</TableCell>
                        <TableCell>{pkg.minGuests}</TableCell>
                        <TableCell>{visibilityBadges(pkg)}</TableCell>
                        <TableCell className="text-sm whitespace-nowrap">{formatDate(pkg.createdAt)}</TableCell>
                        <TableCell className="pr-5">
                          <div className="flex justify-end gap-1.5">
                            <Button variant="outline" size="icon-sm" title="View details" onClick={() => setViewTarget(pkg)}>
                              <Eye />
                            </Button>
                            <Button variant="outline" size="icon-sm" title="Edit package" onClick={() => setEditTarget(pkg)}>
                              <Pencil />
                            </Button>
                            {!pkg.isDeleted ? (
                              <>
                                <Button
                                  variant="outline"
                                  size="icon-sm"
                                  title={pkg.isHidden ? "Show package again" : "Hide package"}
                                  disabled={visibilityMutation.isPending}
                                  onClick={() => visibilityMutation.mutate({ id: pkg._id, isHidden: !pkg.isHidden })}
                                >
                                  {pkg.isHidden ? <Eye /> : <EyeOff />}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon-sm"
                                  title="Remove package from platform"
                                  className="text-destructive hover:text-destructive"
                                  onClick={() => setRemoveTarget(pkg)}
                                >
                                  <Trash2 />
                                </Button>
                              </>
                            ) : null}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile / tablet cards */}
              <ul className="divide-y divide-border xl:hidden">
                {packages.map((pkg) => (
                  <li key={pkg._id} className="space-y-3 p-4">
                    <div className="flex items-start gap-3">
                      <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                        <Image src={pkg.image} alt="" fill sizes="80px" className="object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{pkg.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {pkg.manager?.businessName ?? "—"} · {pkg.category?.name ?? "Uncategorised"}
                        </p>
                        <p className="mt-1 text-sm font-medium">
                          {formatBDT(pkg.pricePerPerson)} <span className="text-xs font-normal text-muted-foreground">/ person · min {pkg.minGuests} guests</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">{visibilityBadges(pkg)}</div>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" size="sm" onClick={() => setViewTarget(pkg)}><Eye /> View</Button>
                      <Button variant="outline" size="sm" onClick={() => setEditTarget(pkg)}><Pencil /> Edit</Button>
                      {!pkg.isDeleted ? (
                        <>
                          <Button variant="outline" size="sm" onClick={() => visibilityMutation.mutate({ id: pkg._id, isHidden: !pkg.isHidden })}>
                            {pkg.isHidden ? <Eye /> : <EyeOff />} {pkg.isHidden ? "Show" : "Hide"}
                          </Button>
                          <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => setRemoveTarget(pkg)}>
                            <Trash2 /> Remove
                          </Button>
                        </>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}

          {meta && meta.totalPages > 1 ? (
            <div className="border-t border-border py-4">
              <Pagination page={page} totalPages={meta.totalPages} onPageChange={setPage} />
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* ---------------------------- View dialog ---------------------------- */}
      <Dialog open={Boolean(viewTarget)} onOpenChange={(open) => !open && setViewTarget(null)}>
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
          {viewTarget ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-heading text-xl">{viewTarget.name}</DialogTitle>
                <DialogDescription>
                  {viewTarget.category?.name ?? "Uncategorised"} · by {viewTarget.manager?.businessName ?? "Unknown manager"} ({viewTarget.manager?.email ?? "no email"})
                </DialogDescription>
              </DialogHeader>

              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-muted">
                <Image src={viewTarget.image} alt={viewTarget.name} fill sizes="640px" className="object-cover" />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {visibilityBadges(viewTarget)}
                {viewTarget.ratingCount > 0 ? <StarRating value={viewTarget.ratingAvg} showValue count={viewTarget.ratingCount} /> : null}
              </div>

              <div className="grid gap-3 rounded-xl border border-border bg-background/60 p-4 text-sm sm:grid-cols-3">
                <div>
                  <p className="text-xs text-muted-foreground">Price per person</p>
                  <p className="mt-0.5 font-heading text-lg font-semibold">{formatBDT(viewTarget.pricePerPerson)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Minimum guests</p>
                  <p className="mt-0.5 font-heading text-lg font-semibold">{viewTarget.minGuests}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Created</p>
                  <p className="mt-0.5 font-medium">{formatDate(viewTarget.createdAt)}</p>
                </div>
              </div>

              <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">{viewTarget.description}</p>

              {viewTarget.additionalInfo ? (
                <div className="rounded-xl bg-muted/70 p-3 text-sm">
                  <span className="font-medium">Additional information: </span>
                  <span className="text-muted-foreground">{viewTarget.additionalInfo}</span>
                </div>
              ) : null}

              <div>
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Included menu items ({viewTarget.menuItems.length})
                </p>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {viewTarget.menuItems.map((item) => (
                    <li key={item._id ?? item.name} className="rounded-lg border border-border bg-background/60 px-3 py-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-medium">{item.name}</span>
                        <Badge variant="outline" className="px-1.5 py-0 text-[10px] text-muted-foreground">{item.foodCategory}</Badge>
                      </div>
                      {item.description ? <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p> : null}
                    </li>
                  ))}
                </ul>
              </div>

              {viewTarget.manager ? (
                <div className="rounded-xl border border-border bg-background/60 p-3 text-sm">
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Catering manager</p>
                  <p className="mt-1 font-medium">{viewTarget.manager.businessName}</p>
                  <p className="text-xs text-muted-foreground">
                    {viewTarget.manager.ownerName ? `${viewTarget.manager.ownerName} · ` : ""}{viewTarget.manager.email || ""}
                    {viewTarget.manager.isActive === false ? " · account inactive" : ""}
                  </p>
                  {viewTarget.manager.address ? <p className="mt-1 text-xs text-muted-foreground">{viewTarget.manager.address}</p> : null}
                </div>
              ) : null}
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* ---------------------------- Edit dialog (reuses PackageForm) ---------------------------- */}
      <Dialog open={Boolean(editTarget)} onOpenChange={(open) => !open && setEditTarget(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Edit Package (Admin)</DialogTitle>
            <DialogDescription>
              Changes apply to the live listing immediately. Existing bookings keep their saved snapshot.
            </DialogDescription>
          </DialogHeader>
          {editTarget ? (
            <PackageForm
              key={editTarget._id}
              mode="edit"
              packageId={editTarget._id}
              initialData={editTarget}
              apiBase="/admin/packages"
              onCancel={() => setEditTarget(null)}
              onSuccess={() => {
                setEditTarget(null);
                queryClient.invalidateQueries({ queryKey: ["admin-packages"] });
                queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      {/* ---------------------------- Remove confirmation ---------------------------- */}
      <AlertDialog open={Boolean(removeTarget)} onOpenChange={(open) => !open && setRemoveTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove “{removeTarget?.name}” from the platform?</AlertDialogTitle>
            <AlertDialogDescription>
              The package will be immediately hidden from customers, the public catalog and wishlists. It is a soft
              removal — existing bookings and their history stay intact. The catering manager will be notified.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={removeMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90"
              disabled={removeMutation.isPending}
              onClick={(event) => {
                event.preventDefault();
                if (removeTarget) removeMutation.mutate(removeTarget._id);
              }}
            >
              {removeMutation.isPending ? <Spinner /> : <Trash2 />} Remove Package
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
