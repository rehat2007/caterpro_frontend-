"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { RotateCcw, Search, SlidersHorizontal, UtensilsCrossed, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";
import { PackageCard } from "@/components/packages/package-card";
import { PackageGridSkeleton } from "@/components/packages/package-grid-skeleton";
import { apiGet, type PaginationMeta } from "@/lib/api";
import { DEFAULT_PAGE_SIZE, PACKAGE_SORT_OPTIONS, PRICE_RANGES } from "@/lib/constants";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { CateringPackage, Category } from "@/types";

interface PackagesBrowserProps {
  heading?: string;
  subheading?: string;
}

/**
 * Catalog browser used by /packages and /dashboard/customer/packages.
 *
 * All filtering/sorting/pagination happens on the SERVER (Challenge 1):
 * the URL query string is the single source of truth, so refreshing or
 * sharing a filtered link keeps the exact same results.
 */
export function PackagesBrowser({
  heading = "Explore Catering Packages",
  subheading = "Fixed-price menus from verified catering partners. Search, filter and compare — then book the one that fits your event.",
}: PackagesBrowserProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ---- Read current filters from the URL ----
  const urlSearch = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);

  // ---- Local input state (synced with the URL) ----
  const [searchInput, setSearchInput] = useState(urlSearch);
  const [minInput, setMinInput] = useState(minPrice);
  const [maxInput, setMaxInput] = useState(maxPrice);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const debouncedSearch = useDebouncedValue(searchInput, 400);

  // Keep local inputs in sync when the URL changes elsewhere (back button, clear filters...).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional sync of the search input with the URL
    setSearchInput(urlSearch);
  }, [urlSearch]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional sync of the price inputs with the URL
    setMinInput(minPrice);
    setMaxInput(maxPrice);
  }, [minPrice, maxPrice]);

  /** Update URL query params. Any change other than `page` resets pagination to page 1. */
  function updateParams(patch: Record<string, string | number | undefined>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value === undefined || value === "") next.delete(key);
      else next.set(key, String(value));
    }
    if (!("page" in patch)) next.delete("page");
    if (next.get("sort") === "newest") next.delete("sort");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  // Debounced search -> URL
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== urlSearch) updateParams({ search: trimmed || undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // ---- Server queries ----
  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: () => apiGet<Category[]>("/categories").then((res) => res.data),
    staleTime: 5 * 60_000,
  });

  const queryString = useMemo(() => {
    const q = new URLSearchParams();
    if (urlSearch) q.set("search", urlSearch);
    if (category) q.set("category", category);
    if (minPrice) q.set("minPrice", minPrice);
    if (maxPrice) q.set("maxPrice", maxPrice);
    if (sort && sort !== "newest") q.set("sort", sort);
    q.set("page", String(page));
    q.set("limit", String(DEFAULT_PAGE_SIZE));
    return q.toString();
  }, [urlSearch, category, minPrice, maxPrice, sort, page]);

  const packagesQuery = useQuery({
    queryKey: ["packages", queryString],
    queryFn: () =>
      apiGet<CateringPackage[]>(`/packages?${queryString}`).then((res) => ({
        items: res.data,
        meta: res.meta as PaginationMeta | undefined,
      })),
    placeholderData: keepPreviousData,
  });

  const packages = packagesQuery.data?.items ?? [];
  const meta = packagesQuery.data?.meta;
  const categories = categoriesQuery.data ?? [];

  const hasActiveFilters = Boolean(urlSearch || category || minPrice || maxPrice || sort !== "newest");

  function clearFilters() {
    setSearchInput("");
    setMinInput("");
    setMaxInput("");
    router.replace(pathname, { scroll: false });
  }

  function selectPriceRange(presetMin: number | undefined, presetMax: number | undefined) {
    const isActive =
      (presetMin ? String(presetMin) : "") === minPrice &&
      (presetMax ? String(presetMax) : "") === maxPrice;
    updateParams({
      minPrice: isActive ? undefined : presetMin ? String(presetMin) : undefined,
      maxPrice: isActive ? undefined : presetMax ? String(presetMax) : undefined,
    });
  }

  function applyCustomPrice() {
    const min = minInput.trim();
    const max = maxInput.trim();
    if (min && max && Number(min) > Number(max)) {
      toast.error("Minimum price cannot be greater than maximum price.");
      return;
    }
    updateParams({ minPrice: min || undefined, maxPrice: max || undefined });
  }

  const activeCategory = categories.find((c) => c.slug === category);

  // Shared filter panel (rendered in the desktop sidebar and the mobile sheet)
  const filterPanel = (
    <div className="space-y-7">
      {/* Category */}
      <div>
        <h3 className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">Catering Category</h3>
        <div className="mt-3 space-y-1.5">
          <button
            type="button"
            onClick={() => updateParams({ category: undefined })}
            className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors ${
              !category ? "bg-espresso font-medium text-cream" : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            All categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => updateParams({ category: cat.slug })}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                category === cat.slug
                  ? "bg-espresso font-medium text-cream"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              <span className="truncate">{cat.name}</span>
              <span className="text-xs opacity-70">{cat.packageCount ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price per person */}
      <div>
        <h3 className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">Price per person (৳)</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRICE_RANGES.map((range) => {
            const active =
              (range.minPrice ? String(range.minPrice) : "") === minPrice &&
              (range.maxPrice ? String(range.maxPrice) : "") === maxPrice;
            return (
              <button
                key={range.label}
                type="button"
                onClick={() => selectPriceRange(range.minPrice, range.maxPrice)}
                className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-espresso bg-espresso text-cream"
                    : "border-border bg-card text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                }`}
              >
                {range.label}
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div>
            <Label htmlFor="min-price" className="text-xs text-muted-foreground">
              Min
            </Label>
            <Input
              id="min-price"
              type="number"
              min={0}
              placeholder="0"
              value={minInput}
              onChange={(event) => setMinInput(event.target.value)}
              className="mt-1 h-9"
            />
          </div>
          <div>
            <Label htmlFor="max-price" className="text-xs text-muted-foreground">
              Max
            </Label>
            <Input
              id="max-price"
              type="number"
              min={0}
              placeholder="Any"
              value={maxInput}
              onChange={(event) => setMaxInput(event.target.value)}
              className="mt-1 h-9"
            />
          </div>
        </div>
        <Button type="button" variant="secondary" size="sm" className="mt-2 w-full" onClick={applyCustomPrice}>
          Apply price range
        </Button>
      </div>

      {hasActiveFilters ? (
        <Button type="button" variant="ghost" className="w-full text-muted-foreground" onClick={clearFilters}>
          <RotateCcw /> Clear all filters
        </Button>
      ) : null}
    </div>
  );

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Page header */}
      <div className="max-w-2xl border-b border-border pb-6">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-paprika uppercase">Catering catalog</p>
        <h1 className="mt-2 font-heading text-[1.9rem] leading-tight font-semibold tracking-tight text-balance sm:text-[2.2rem]">
          {heading}
        </h1>
        <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">{subheading}</p>
      </div>

      <div className="mt-7 flex flex-col gap-8 lg:flex-row">
        {/* Desktop filter sidebar */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-24 rounded-xl border border-border bg-card p-4">
            {filterPanel}
          </div>
        </aside>

        {/* Results */}
        <div className="min-w-0 flex-1">
          {/* Toolbar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search packages by name..."
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                className="h-9 bg-card pl-9"
                aria-label="Search packages by name"
              />
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-9 lg:hidden"
                onClick={() => setMobileFiltersOpen(true)}
              >
                <SlidersHorizontal /> Filters
                {hasActiveFilters ? <Badge className="ml-1 size-5 justify-center rounded-full p-0 text-[10px]">!</Badge> : null}
              </Button>

              <Select
                value={sort}
                onValueChange={(value) => updateParams({ sort: value === "newest" ? undefined : value })}
              >
                <SelectTrigger className="h-9 w-[190px] bg-card" aria-label="Sort packages">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  {PACKAGE_SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Result count + active filter chips */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {packagesQuery.isPending ? (
              <span>Finding the best menus…</span>
            ) : (
              <span>
                Showing <strong className="text-foreground">{packages.length}</strong> of{" "}
                <strong className="text-foreground">{meta?.total ?? 0}</strong>{" "}
                {(meta?.total ?? 0) === 1 ? "package" : "packages"}
              </span>
            )}
            {packagesQuery.isFetching && !packagesQuery.isPending ? (
              <span className="text-xs">· updating…</span>
            ) : null}
          </div>

          {hasActiveFilters ? (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {urlSearch ? (
                <Button type="button" variant="secondary" size="sm" className="h-7 rounded-md px-2.5 text-xs" onClick={() => { setSearchInput(""); updateParams({ search: undefined }); }}>
                  “{urlSearch}” <X className="size-3" />
                </Button>
              ) : null}
              {category ? (
                <Button type="button" variant="secondary" size="sm" className="h-7 rounded-md px-2.5 text-xs" onClick={() => updateParams({ category: undefined })}>
                  {activeCategory?.name ?? category} <X className="size-3" />
                </Button>
              ) : null}
              {minPrice || maxPrice ? (
                <Button type="button" variant="secondary" size="sm" className="h-7 rounded-md px-2.5 text-xs" onClick={() => updateParams({ minPrice: undefined, maxPrice: undefined })}>
                  ৳{minPrice || "0"} – {maxPrice ? `৳${maxPrice}` : "Any"} <X className="size-3" />
                </Button>
              ) : null}
              {sort !== "newest" ? (
                <Button type="button" variant="secondary" size="sm" className="h-7 rounded-md px-2.5 text-xs" onClick={() => updateParams({ sort: undefined })}>
                  {PACKAGE_SORT_OPTIONS.find((o) => o.value === sort)?.label ?? sort} <X className="size-3" />
                </Button>
              ) : null}
              <button type="button" onClick={clearFilters} className="text-xs font-medium text-paprika hover:underline">
                Clear all
              </button>
            </div>
          ) : null}

          {/* Grid states */}
          <div className="mt-6">
            {packagesQuery.isPending ? (
              <PackageGridSkeleton count={6} />
            ) : packagesQuery.isError ? (
              <ErrorState
                title="Couldn't load packages"
                message="Something went wrong while fetching catering packages. Please try again."
                onRetry={() => packagesQuery.refetch()}
              />
            ) : packages.length === 0 ? (
              <EmptyState
                icon={UtensilsCrossed}
                title="No packages match your filters"
                description="Try a different search term, widen your price range or clear the filters to see everything available."
                action={
                  hasActiveFilters ? (
                    <Button variant="outline" onClick={clearFilters}>
                      <RotateCcw /> Clear all filters
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {packages.map((pkg) => (
                  <PackageCard key={pkg._id} pkg={pkg} />
                ))}
              </div>
            )}
          </div>

          {/* Pagination */}
          {meta && meta.totalPages > 1 ? (
            <Pagination
              className="mt-10"
              page={page}
              totalPages={meta.totalPages}
              onPageChange={(nextPage) => updateParams({ page: nextPage === 1 ? undefined : nextPage })}
            />
          ) : null}
        </div>
      </div>

      {/* Mobile filter sheet */}
      <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
        <SheetContent side="left" className="w-[320px] overflow-y-auto bg-background p-0">
          <SheetHeader>
            <SheetTitle className="font-heading text-lg">Filter Packages</SheetTitle>
          </SheetHeader>
          <div className="px-5 pt-2 pb-8">{filterPanel}</div>
        </SheetContent>
      </Sheet>
    </section>
  );
}
