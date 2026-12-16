"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ClipboardList, Eye, Plus, Search, UserCheck, UserX, Users, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { Pagination } from "@/components/shared/pagination";
import { Spinner } from "@/components/shared/spinner";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { apiGet, apiPatch, apiPost, ApiError, type PaginationMeta } from "@/lib/api";
import { formatBDT, formatDate, formatDateTime } from "@/lib/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import type { Booking, CateringPackage } from "@/types";

interface ManagerItem {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string;
  isActive: boolean;
  createdAt: string;
  business: { businessName: string; description: string; contactNumber: string; address: string; businessImage: string } | null;
  packagesCount: number;
  bookingsCount: number;
  completedCount: number;
}

interface ManagerDetail {
  manager: ManagerItem;
  stats: { totalBookings: number; completedEvents: number; awaitingPayment: number; totalRevenue: number; successfulTransactions: number; totalPackages: number };
  packages: CateringPackage[];
  bookings: Booking[];
}

interface PartnerRequestItem {
  _id: string;
  userId: string;
  businessName: string;
  description: string;
  contactNumber: string;
  address: string;
  status: "pending" | "approved" | "rejected";
  adminNote: string;
  createdAt: string;
  user: { id: string; name: string; email: string; phone: string; image: string | null; role: string } | null;
}

const EMPTY_MANAGER_FORM = { name: "", email: "", password: "", businessName: "", contactNumber: "", address: "", description: "" };

/** Admin "Manage Catering Managers": list managers, add/activate/deactivate + partner applications. */
export function AdminManagers() {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const initialTab = searchParams.get("tab") === "requests" ? "requests" : "managers";
  const [tab, setTab] = useState(initialTab);
  // Keep the tab in sync when navigating to /dashboard/admin/managers?tab=requests while mounted.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional sync with the URL query
    if (searchParams.get("tab") === "requests") setTab("requests");
  }, [searchParams]);

  // ---- Managers tab state ----
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 400);
  const [activeFilter, setActiveFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [detailManager, setDetailManager] = useState<ManagerItem | null>(null);
  const [statusTarget, setStatusTarget] = useState<ManagerItem | null>(null);
  const [busy, setBusy] = useState(false);

  // Add manager dialog
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState(EMPTY_MANAGER_FORM);
  const [addError, setAddError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  // ---- Partner requests tab state ----
  const [requestStatus, setRequestStatus] = useState("pending");
  const [requestPage, setRequestPage] = useState(1);
  const [approveTarget, setApproveTarget] = useState<PartnerRequestItem | null>(null);
  const [rejectTarget, setRejectTarget] = useState<PartnerRequestItem | null>(null);
  const [rejectNote, setRejectNote] = useState("");
  const [requestBusy, setRequestBusy] = useState<"approve" | "reject" | null>(null);

  // ---- Queries ----
  const managersQueryString = [
    `page=${page}`,
    "limit=8",
    debouncedSearch.trim() ? `search=${encodeURIComponent(debouncedSearch.trim())}` : "",
    activeFilter !== "all" ? `isActive=${activeFilter}` : "",
  ]
    .filter(Boolean)
    .join("&");

  const managersQuery = useQuery({
    queryKey: ["admin-managers", managersQueryString],
    queryFn: () =>
      apiGet<ManagerItem[]>(`/admin/managers?${managersQueryString}`).then((res) => ({
        items: res.data,
        meta: res.meta as PaginationMeta | undefined,
      })),
    placeholderData: keepPreviousData,
  });
  const managers = managersQuery.data?.items ?? [];
  const managersMeta = managersQuery.data?.meta;

  const detailQuery = useQuery({
    queryKey: ["admin-manager-detail", detailManager?.id],
    queryFn: () => apiGet<ManagerDetail>(`/admin/managers/${detailManager!.id}`).then((res) => res.data),
    enabled: Boolean(detailManager),
  });

  const requestsQueryString = `page=${requestPage}&limit=6${requestStatus !== "all" ? `&status=${requestStatus}` : ""}`;
  const requestsQuery = useQuery({
    queryKey: ["admin-partner-requests", requestsQueryString],
    queryFn: () =>
      apiGet<PartnerRequestItem[]>(`/admin/partner-requests?${requestsQueryString}`).then((res) => ({
        items: res.data,
        meta: res.meta as PaginationMeta | undefined,
      })),
  });
  const requests = requestsQuery.data?.items ?? [];
  const requestsMeta = requestsQuery.data?.meta;

  function refreshAll() {
    queryClient.invalidateQueries({ queryKey: ["admin-managers"] });
    queryClient.invalidateQueries({ queryKey: ["admin-manager-detail"] });
    queryClient.invalidateQueries({ queryKey: ["admin-partner-requests"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    queryClient.invalidateQueries({ queryKey: ["admin-customers"] });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }

  // ---- Handlers ----
  async function handleToggleStatus() {
    if (!statusTarget) return;
    setBusy(true);
    const nextActive = !statusTarget.isActive;
    try {
      await apiPatch(`/admin/managers/${statusTarget.id}/status`, { isActive: nextActive });
      toast.success(nextActive ? "Manager account activated" : "Manager account deactivated", {
        description: nextActive
          ? `${statusTarget.business?.businessName ?? statusTarget.name} can sign in and their published packages are visible again.`
          : `${statusTarget.business?.businessName ?? statusTarget.name} lost access immediately and their packages are hidden from customers.`,
      });
      refreshAll();
      setStatusTarget(null);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not update the manager status.");
    } finally {
      setBusy(false);
    }
  }

  async function handleAddManager(event: React.FormEvent) {
    event.preventDefault();
    setAddError(null);
    if (!addForm.name.trim() || !addForm.email.trim() || addForm.password.length < 8 || !addForm.businessName.trim()) {
      setAddError("Name, email, a password of at least 8 characters and a business name are required.");
      return;
    }
    setAdding(true);
    try {
      await apiPost("/admin/managers", {
        name: addForm.name.trim(),
        email: addForm.email.trim(),
        password: addForm.password,
        businessName: addForm.businessName.trim(),
        contactNumber: addForm.contactNumber.trim(),
        address: addForm.address.trim(),
        description: addForm.description.trim(),
      });
      toast.success("Catering Manager account created", {
        description: `${addForm.name} can now sign in with ${addForm.email}. Share the password securely with them.`,
      });
      setAddOpen(false);
      setAddForm(EMPTY_MANAGER_FORM);
      refreshAll();
    } catch (error) {
      setAddError(error instanceof ApiError ? error.message : "Could not create the manager account.");
    } finally {
      setAdding(false);
    }
  }

  async function handleReviewRequest(action: "approve" | "reject") {
    const target = action === "approve" ? approveTarget : rejectTarget;
    if (!target) return;
    setRequestBusy(action);
    try {
      await apiPatch(`/admin/partner-requests/${target._id}`, {
        action,
        adminNote: action === "reject" ? rejectNote.trim() : "",
      });
      toast.success(action === "approve" ? "Application approved" : "Application rejected", {
        description: action === "approve"
          ? `${target.user?.name ?? "The applicant"} is now a Catering Manager for “${target.businessName}”.`
          : "The applicant has been notified with your note.",
      });
      refreshAll();
      setApproveTarget(null);
      setRejectTarget(null);
      setRejectNote("");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Could not process the application.");
    } finally {
      setRequestBusy(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="Manage Catering Managers"
        description="Authorize partners, control account access and review applications from customers who want to become catering partners."
        action={
          <Button onClick={() => { setAddForm(EMPTY_MANAGER_FORM); setAddError(null); setAddOpen(true); }}>
            <Plus /> Add Manager
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-5">
          <TabsTrigger value="managers">
            <Users /> Catering Managers
          </TabsTrigger>
          <TabsTrigger value="requests">
            <ClipboardList /> Partner Requests
          </TabsTrigger>
        </TabsList>

        {/* ---------------------------- MANAGERS TAB ---------------------------- */}
        <TabsContent value="managers">
          <Card className="gap-0 py-0">
            <CardHeader className="flex flex-col gap-3 border-b border-border px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
              <CardTitle className="text-base">All Catering Managers</CardTitle>
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative">
                  <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setPage(1);
                    }}
                    className="h-9 w-full pl-9 sm:w-[230px]"
                  />
                </div>
                <Select value={activeFilter} onValueChange={(value) => { setActiveFilter(value); setPage(1); }}>
                  <SelectTrigger className="h-9 w-full sm:w-[150px]" aria-label="Filter by account status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    <SelectItem value="true">Active only</SelectItem>
                    <SelectItem value="false">Inactive only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              {managersQuery.isPending ? (
                <div className="space-y-3 p-5">
                  {[0, 1, 2].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
                </div>
              ) : managersQuery.isError ? (
                <div className="p-5"><ErrorState title="Couldn't load managers" onRetry={() => managersQuery.refetch()} /></div>
              ) : managers.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    icon={Users}
                    title="No catering managers found"
                    description="Approve a partner request, promote a customer, or add a manager directly."
                    className="border-0 bg-transparent"
                  />
                </div>
              ) : (
                <>
                  <div className="hidden overflow-x-auto lg:block">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="pl-5">Manager</TableHead>
                          <TableHead>Business</TableHead>
                          <TableHead>Packages</TableHead>
                          <TableHead>Bookings</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Joined</TableHead>
                          <TableHead className="pr-5 text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {managers.map((manager) => (
                          <TableRow key={manager.id}>
                            <TableCell className="pl-5">
                              <p className="font-medium">{manager.name}</p>
                              <p className="text-xs text-muted-foreground">{manager.email}</p>
                            </TableCell>
                            <TableCell className="max-w-[180px] truncate">{manager.business?.businessName ?? "—"}</TableCell>
                            <TableCell>{manager.packagesCount}</TableCell>
                            <TableCell>{manager.bookingsCount}</TableCell>
                            <TableCell>
                              <Badge className={manager.isActive ? "border-0 bg-emerald-100 text-emerald-800 hover:bg-emerald-100" : "border-0 bg-red-100 text-red-700 hover:bg-red-100"}>
                                {manager.isActive ? "Active" : "Inactive"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm whitespace-nowrap">{formatDate(manager.createdAt)}</TableCell>
                            <TableCell className="pr-5">
                              <div className="flex justify-end gap-1.5">
                                <Button variant="outline" size="sm" onClick={() => setDetailManager(manager)}>
                                  <Eye /> View
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className={manager.isActive ? "text-destructive hover:text-destructive" : "text-emerald-700 hover:text-emerald-700"}
                                  onClick={() => setStatusTarget(manager)}
                                >
                                  {manager.isActive ? <UserX /> : <UserCheck />}
                                  {manager.isActive ? "Deactivate" : "Activate"}
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <ul className="divide-y divide-border lg:hidden">
                    {managers.map((manager) => (
                      <li key={manager.id} className="space-y-2.5 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="truncate font-medium">{manager.name}</p>
                            <p className="truncate text-xs text-muted-foreground">{manager.email}</p>
                            <p className="mt-1 text-sm">{manager.business?.businessName ?? "No business profile"}</p>
                          </div>
                          <Badge className={manager.isActive ? "border-0 bg-emerald-100 text-emerald-800 hover:bg-emerald-100" : "border-0 bg-red-100 text-red-700 hover:bg-red-100"}>
                            {manager.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {manager.packagesCount} packages · {manager.bookingsCount} bookings · joined {formatDate(manager.createdAt)}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <Button variant="outline" size="sm" onClick={() => setDetailManager(manager)}>
                            <Eye /> View details
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => setStatusTarget(manager)}>
                            {manager.isActive ? <UserX /> : <UserCheck />}
                            {manager.isActive ? "Deactivate" : "Activate"}
                          </Button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {managersMeta && managersMeta.totalPages > 1 ? (
                <div className="border-t border-border py-4">
                  <Pagination page={page} totalPages={managersMeta.totalPages} onPageChange={setPage} />
                </div>
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---------------------------- PARTNER REQUESTS TAB ---------------------------- */}
        <TabsContent value="requests">
          <Card className="gap-0 py-0">
            <CardHeader className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="text-base">Catering Partner Applications</CardTitle>
              <Select value={requestStatus} onValueChange={(value) => { setRequestStatus(value); setRequestPage(1); }}>
                <SelectTrigger className="h-9 w-full sm:w-[170px]" aria-label="Filter applications by status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                  <SelectItem value="all">All applications</SelectItem>
                </SelectContent>
              </Select>
            </CardHeader>

            <CardContent className="p-0">
              {requestsQuery.isPending ? (
                <div className="space-y-3 p-5">
                  {[0, 1].map((i) => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
                </div>
              ) : requestsQuery.isError ? (
                <div className="p-5"><ErrorState title="Couldn't load partner requests" onRetry={() => requestsQuery.refetch()} /></div>
              ) : requests.length === 0 ? (
                <div className="p-5">
                  <EmptyState
                    icon={ClipboardList}
                    title={requestStatus === "pending" ? "No pending applications" : "No applications found"}
                    description="When a customer applies to become a Catering Partner from the “Become a Catering Partner” page, the application appears here for your review."
                    className="border-0 bg-transparent"
                  />
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {requests.map((request) => (
                    <li key={request._id} className="space-y-3 p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-heading text-lg font-semibold">{request.businessName}</h3>
                            <Badge
                              className={
                                request.status === "pending"
                                  ? "border-0 bg-amber-100 text-amber-800 hover:bg-amber-100"
                                  : request.status === "approved"
                                    ? "border-0 bg-emerald-100 text-emerald-800 hover:bg-emerald-100"
                                    : "border-0 bg-red-100 text-red-700 hover:bg-red-100"
                              }
                            >
                              {request.status}
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-sm text-muted-foreground">
                            Applicant: <span className="font-medium text-foreground">{request.user?.name ?? "Unknown"}</span>{" "}
                            ({request.user?.email ?? "—"}) · Applied {formatDateTime(request.createdAt)}
                          </p>
                        </div>
                        {request.status === "pending" ? (
                          <div className="flex flex-wrap gap-2">
                            <Button size="sm" onClick={() => setApproveTarget(request)}>
                              <Check /> Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-destructive hover:text-destructive"
                              onClick={() => { setRejectNote(""); setRejectTarget(request); }}
                            >
                              <X /> Reject
                            </Button>
                          </div>
                        ) : null}
                      </div>

                      <p className="text-sm leading-relaxed text-muted-foreground">{request.description || "No description provided."}</p>

                      <div className="grid gap-2 rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground sm:grid-cols-2">
                        <p><span className="font-medium text-foreground">Contact number: </span>{request.contactNumber || "—"}</p>
                        <p><span className="font-medium text-foreground">Applicant phone: </span>{request.user?.phone || "—"}</p>
                        <p className="sm:col-span-2"><span className="font-medium text-foreground">Address / service area: </span>{request.address || "—"}</p>
                        {request.adminNote ? (
                          <p className="sm:col-span-2"><span className="font-medium text-foreground">Admin note: </span>{request.adminNote}</p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {requestsMeta && requestsMeta.totalPages > 1 ? (
                <div className="border-t border-border py-4">
                  <Pagination page={requestPage} totalPages={requestsMeta.totalPages} onPageChange={setRequestPage} />
                </div>
              ) : null}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ---------------------------- Manager detail dialog ---------------------------- */}
      <Dialog open={Boolean(detailManager)} onOpenChange={(open) => !open && setDetailManager(null)}>
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">{detailManager?.business?.businessName ?? detailManager?.name}</DialogTitle>
            <DialogDescription>
              {detailManager?.name} · {detailManager?.email} · {detailManager?.phone || "no phone"}
            </DialogDescription>
          </DialogHeader>

          {detailQuery.isPending ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-40 w-full" />
            </div>
          ) : detailQuery.isError || !detailQuery.data ? (
            <ErrorState title="Couldn't load manager details" onRetry={() => detailQuery.refetch()} />
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                <div className="rounded-xl border border-border bg-background/60 p-3">
                  <p className="text-[11px] text-muted-foreground">Total Bookings</p>
                  <p className="mt-1 font-heading text-xl font-semibold">{detailQuery.data.stats.totalBookings}</p>
                </div>
                <div className="rounded-xl border border-border bg-background/60 p-3">
                  <p className="text-[11px] text-muted-foreground">Completed Events</p>
                  <p className="mt-1 font-heading text-xl font-semibold">{detailQuery.data.stats.completedEvents}</p>
                </div>
                <div className="rounded-xl border border-border bg-background/60 p-3">
                  <p className="text-[11px] text-muted-foreground">Revenue Received</p>
                  <p className="mt-1 font-heading text-xl font-semibold">{formatBDT(detailQuery.data.stats.totalRevenue)}</p>
                </div>
                <div className="rounded-xl border border-border bg-background/60 p-3">
                  <p className="text-[11px] text-muted-foreground">Packages</p>
                  <p className="mt-1 font-heading text-xl font-semibold">{detailQuery.data.stats.totalPackages}</p>
                </div>
              </div>

              {detailQuery.data.manager.business ? (
                <div className="rounded-xl border border-border bg-background/60 p-4 text-sm">
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Business profile</p>
                  <p className="mt-2 font-medium">{detailQuery.data.manager.business.businessName}</p>
                  <p className="mt-1 text-muted-foreground">{detailQuery.data.manager.business.description || "No description."}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {detailQuery.data.manager.business.contactNumber || "No contact number"} · {detailQuery.data.manager.business.address || "No address"}
                  </p>
                </div>
              ) : null}

              <div>
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Packages ({detailQuery.data.packages.length})
                </p>
                {detailQuery.data.packages.length === 0 ? (
                  <p className="mt-2 text-sm text-muted-foreground">This manager hasn&apos;t created any packages yet.</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {detailQuery.data.packages.map((pkg) => (
                      <li key={pkg._id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background/60 p-3 text-sm">
                        <div>
                          <p className="font-medium">{pkg.name}</p>
                          <p className="text-xs text-muted-foreground">{formatBDT(pkg.pricePerPerson)} / person · min {pkg.minGuests} guests</p>
                        </div>
                        <div className="flex gap-1.5">
                          <Badge variant="outline">{pkg.isPublished ? "Published" : "Draft"}</Badge>
                          {pkg.isHidden ? <Badge className="border-0 bg-red-100 text-red-700 hover:bg-red-100">Hidden</Badge> : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Recent bookings ({detailQuery.data.bookings.length})
                </p>
                {detailQuery.data.bookings.length === 0 ? (
                  <p className="mt-2 text-sm text-muted-foreground">No bookings for this manager yet.</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {detailQuery.data.bookings.slice(0, 8).map((booking) => (
                      <li key={booking._id} className="rounded-xl border border-border bg-background/60 p-3 text-sm">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate font-medium">{booking.customerSnapshot?.name} · {booking.packageSnapshot.name}</p>
                          <span className="shrink-0 font-medium">{formatBDT(booking.totalAmount)}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">{booking.bookingCode} · {formatDate(booking.eventDate)}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          <BookingStatusBadge status={booking.status} />
                          <PaymentStatusBadge status={booking.paymentStatus} bookingStatus={booking.status} />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ---------------------------- Activate / Deactivate confirm ---------------------------- */}
      <AlertDialog open={Boolean(statusTarget)} onOpenChange={(open) => { if (!open && !busy) setStatusTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {statusTarget?.isActive ? "Deactivate this manager account?" : "Activate this manager account?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {statusTarget?.isActive ? (
                <>
                  <strong>{statusTarget?.business?.businessName ?? statusTarget?.name}</strong> will lose access to the
                  manager dashboard immediately (API requests are rejected) and all of their packages are hidden from customers.
                  Existing bookings and history stay intact, and you can reactivate the account anytime.
                </>
              ) : (
                <>
                  <strong>{statusTarget?.business?.businessName ?? statusTarget?.name}</strong> will be able to sign in
                  again and their published packages will reappear in the public catalog.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              className={statusTarget?.isActive ? "bg-destructive text-white hover:bg-destructive/90" : ""}
              onClick={(event) => {
                event.preventDefault();
                handleToggleStatus();
              }}
            >
              {busy ? <Spinner /> : statusTarget?.isActive ? <UserX /> : <UserCheck />}
              {statusTarget?.isActive ? "Yes, deactivate" : "Yes, activate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ---------------------------- Add Manager dialog ---------------------------- */}
      <Dialog open={addOpen} onOpenChange={(open) => { if (!open && !adding) setAddOpen(false); }}>
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Add a Catering Manager</DialogTitle>
            <DialogDescription>
              Creates a new manager account with a password, promotes it to Catering Manager and sets up the
              business profile. The manager can change the password after signing in.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddManager} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="am-name">Full name</Label>
                <Input id="am-name" required value={addForm.name} onChange={(e) => setAddForm({ ...addForm, name: e.target.value })} placeholder="e.g. Farhana Karim" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="am-email">Email address</Label>
                <Input id="am-email" type="email" required value={addForm.email} onChange={(e) => setAddForm({ ...addForm, email: e.target.value })} placeholder="manager@example.com" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="am-password">Temporary password</Label>
                <Input id="am-password" type="text" required minLength={8} value={addForm.password} onChange={(e) => setAddForm({ ...addForm, password: e.target.value })} placeholder="At least 8 characters" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="am-business">Business name</Label>
                <Input id="am-business" required value={addForm.businessName} onChange={(e) => setAddForm({ ...addForm, businessName: e.target.value })} placeholder="e.g. Dhaka Dine Catering" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="am-contact">Contact number</Label>
                <Input id="am-contact" value={addForm.contactNumber} onChange={(e) => setAddForm({ ...addForm, contactNumber: e.target.value })} placeholder="e.g. 01711223344" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="am-address">Business address</Label>
                <Input id="am-address" value={addForm.address} onChange={(e) => setAddForm({ ...addForm, address: e.target.value })} placeholder="e.g. Gulshan, Dhaka" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="am-description">Short business description</Label>
              <Textarea id="am-description" rows={2} value={addForm.description} onChange={(e) => setAddForm({ ...addForm, description: e.target.value })} placeholder="Optional — customers will see this on the manager's packages." />
            </div>

            {addError ? (
              <p role="alert" className="rounded-lg border border-destructive/25 bg-red-50 px-3 py-2 text-sm text-red-700">{addError}</p>
            ) : null}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)} disabled={adding}>Cancel</Button>
              <Button type="submit" disabled={adding}>
                {adding ? <Spinner /> : <Plus />} Create Manager Account
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ---------------------------- Approve application confirm ---------------------------- */}
      <AlertDialog open={Boolean(approveTarget)} onOpenChange={(open) => { if (!open && !requestBusy) setApproveTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Approve this Catering Partner application?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{approveTarget?.user?.name}</strong> will be upgraded from Customer to a{" "}
              <strong>Catering Manager</strong>, and a business profile for{" "}
              <strong>{approveTarget?.businessName}</strong> will be created from this application. They will be
              notified in-app and by email, and can start publishing packages immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={requestBusy === "approve"}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={requestBusy === "approve"}
              onClick={(event) => { event.preventDefault(); handleReviewRequest("approve"); }}
            >
              {requestBusy === "approve" ? <Spinner /> : <Check />} Yes, approve partner
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ---------------------------- Reject application dialog ---------------------------- */}
      <Dialog open={Boolean(rejectTarget)} onOpenChange={(open) => { if (!open && requestBusy !== "reject") setRejectTarget(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Reject this application</DialogTitle>
            <DialogDescription>
              {rejectTarget?.user?.name} will keep their Customer account and receive a notification + email with your note.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="reject-note">Note for the applicant (optional)</Label>
            <Textarea
              id="reject-note"
              rows={3}
              placeholder="e.g. Please add more details about your menu and food safety certifications and apply again."
              value={rejectNote}
              onChange={(event) => setRejectNote(event.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)} disabled={requestBusy === "reject"}>Cancel</Button>
            <Button className="bg-destructive text-white hover:bg-destructive/90" onClick={() => handleReviewRequest("reject")} disabled={requestBusy === "reject"}>
              {requestBusy === "reject" ? <Spinner /> : <X />} Reject Application
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
