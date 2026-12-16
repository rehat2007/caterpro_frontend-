"use client";

import { useEffect, useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Search, ShieldCheck, UserCog, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Pagination } from "@/components/shared/pagination";
import { Spinner } from "@/components/shared/spinner";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/shared/status-badge";
import { apiGet, apiPatch, ApiError, type PaginationMeta } from "@/lib/api";
import { formatBDT, formatDate, getInitials } from "@/lib/format";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Booking, UserRole } from "@/types";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  phone: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  bookingsCount?: number;
}

interface UserDetail {
  user: AdminUser;
  stats: { totalBookings: number; completedEvents: number; totalPaid: number };
  recentBookings: Booking[];
}

const ROLE_OPTIONS: { value: UserRole; label: string; description: string }[] = [
  { value: "customer", label: "Customer", description: "Can browse packages and book catering." },
  { value: "manager", label: "Catering Manager", description: "Gets a manager dashboard and a business profile to publish packages." },
  { value: "admin", label: "Admin", description: "Full access to the entire platform." },
];

/** Admin "Manage Customers": search, view details and change roles. */
export function AdminCustomers() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 400);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const [detailUser, setDetailUser] = useState<AdminUser | null>(null);
  const [roleTarget, setRoleTarget] = useState<AdminUser | null>(null);
  const [newRole, setNewRole] = useState<UserRole>("manager");
  const [roleError, setRoleError] = useState<string | null>(null);
  const [savingRole, setSavingRole] = useState(false);

  const queryString = `role=customer&page=${page}&limit=8${debouncedSearch.trim() ? `&search=${encodeURIComponent(debouncedSearch.trim())}` : ""}`;
  const usersQuery = useQuery({
    queryKey: ["admin-customers", queryString],
    queryFn: () =>
      apiGet<AdminUser[]>(`/admin/users?${queryString}`).then((res) => ({
        items: res.data,
        meta: res.meta as PaginationMeta | undefined,
      })),
    placeholderData: keepPreviousData,
  });
  const users = usersQuery.data?.items ?? [];
  const meta = usersQuery.data?.meta;

  const detailQuery = useQuery({
    queryKey: ["admin-user-detail", detailUser?.id],
    queryFn: () => apiGet<UserDetail>(`/admin/users/${detailUser!.id}`).then((res) => res.data),
    enabled: Boolean(detailUser),
  });

  function openRoleDialog(user: AdminUser) {
    setRoleTarget(user);
    setNewRole("manager");
    setRoleError(null);
  }

  async function handleChangeRole() {
    if (!roleTarget) return;
    if (newRole === roleTarget.role) {
      setRoleError("Please choose a different role.");
      return;
    }
    setSavingRole(true);
    setRoleError(null);
    try {
      await apiPatch(`/admin/users/${roleTarget.id}/role`, { role: newRole });
      toast.success("Role updated", {
        description: `${roleTarget.name} is now ${newRole === "manager" ? "a Catering Manager" : newRole === "admin" ? "an Administrator" : "a Customer"}. They have been notified.`,
      });
      queryClient.invalidateQueries({ queryKey: ["admin-customers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-managers"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      setRoleTarget(null);
    } catch (error) {
      setRoleError(error instanceof ApiError ? error.message : "Could not change this user's role.");
    } finally {
      setSavingRole(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Manage Customers"
        description="View registered customers, inspect their booking activity and change roles when needed."
      />

      <Card className="gap-0 py-0">
        <CardHeader className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base">Registered Customers</CardTitle>
          <div className="relative">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search customers by name or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-9 w-full pl-9 sm:w-[280px]"
            />
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {usersQuery.isPending ? (
            <div className="space-y-3 p-5">
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : usersQuery.isError ? (
            <div className="p-5">
              <ErrorState title="Couldn't load customers" onRetry={() => usersQuery.refetch()} />
            </div>
          ) : users.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={UserRound}
                title="No customers found"
                description={search.trim() ? "No customer matches your search. Try a different name or email." : "Registered customers will appear here."}
                className="border-0 bg-transparent"
              />
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto lg:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-5">Customer</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Bookings</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead className="pr-5 text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="pl-5">
                          <div className="flex items-center gap-3">
                            <Avatar className="size-9">
                              {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
                              <AvatarFallback className="bg-espresso text-xs text-cream">{getInitials(user.name)}</AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="truncate font-medium">{user.name}</p>
                              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm">{user.phone || "—"}</TableCell>
                        <TableCell className="text-sm whitespace-nowrap">{formatDate(user.createdAt)}</TableCell>
                        <TableCell>{user.bookingsCount ?? 0}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">{user.role}</Badge>
                        </TableCell>
                        <TableCell className="pr-5">
                          <div className="flex justify-end gap-1.5">
                            <Button variant="outline" size="sm" onClick={() => setDetailUser(user)}>
                              <Eye /> View
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => openRoleDialog(user)}>
                              <UserCog /> Change Role
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <ul className="divide-y divide-border lg:hidden">
                {users.map((user) => (
                  <li key={user.id} className="space-y-3 p-4">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-10">
                        {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
                        <AvatarFallback className="bg-espresso text-xs text-cream">{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {user.phone || "No phone"} · Joined {formatDate(user.createdAt)} · {user.bookingsCount ?? 0} bookings
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" size="sm" onClick={() => setDetailUser(user)}>
                        <Eye /> View
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => openRoleDialog(user)}>
                        <UserCog /> Change Role
                      </Button>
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

      {/* Customer details dialog */}
      <Dialog open={Boolean(detailUser)} onOpenChange={(open) => !open && setDetailUser(null)}>
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">{detailUser?.name}</DialogTitle>
            <DialogDescription>{detailUser?.email}</DialogDescription>
          </DialogHeader>

          {detailQuery.isPending ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          ) : detailQuery.isError || !detailQuery.data ? (
            <ErrorState title="Couldn't load customer details" onRetry={() => detailQuery.refetch()} />
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-border bg-background/60 p-3">
                  <p className="text-[11px] text-muted-foreground">Total Bookings</p>
                  <p className="mt-1 font-heading text-xl font-semibold">{detailQuery.data.stats.totalBookings}</p>
                </div>
                <div className="rounded-xl border border-border bg-background/60 p-3">
                  <p className="text-[11px] text-muted-foreground">Completed</p>
                  <p className="mt-1 font-heading text-xl font-semibold">{detailQuery.data.stats.completedEvents}</p>
                </div>
                <div className="rounded-xl border border-border bg-background/60 p-3">
                  <p className="text-[11px] text-muted-foreground">Total Paid</p>
                  <p className="mt-1 font-heading text-xl font-semibold">{formatBDT(detailQuery.data.stats.totalPaid)}</p>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-background/60 p-3 text-sm">
                <p><span className="text-muted-foreground">Phone: </span>{detailQuery.data.user.phone || "—"}</p>
                <p className="mt-1"><span className="text-muted-foreground">Joined: </span>{formatDate(detailQuery.data.user.createdAt)}</p>
                <p className="mt-1"><span className="text-muted-foreground">Role: </span><span className="capitalize">{detailQuery.data.user.role}</span></p>
              </div>

              <div>
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Recent bookings</p>
                {detailQuery.data.recentBookings.length === 0 ? (
                  <p className="mt-2 text-sm text-muted-foreground">This customer hasn&apos;t booked anything yet.</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {detailQuery.data.recentBookings.map((booking) => (
                      <li key={booking._id} className="rounded-xl border border-border bg-background/60 p-3 text-sm">
                        <div className="flex items-start justify-between gap-2">
                          <p className="truncate font-medium">{booking.packageSnapshot.name}</p>
                          <span className="shrink-0 font-medium">{formatBDT(booking.totalAmount)}</span>
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {booking.bookingCode} · {formatDate(booking.eventDate)}
                        </p>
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

      {/* Change role dialog */}
      <Dialog open={Boolean(roleTarget)} onOpenChange={(open) => { if (!open && !savingRole) setRoleTarget(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Change Role</DialogTitle>
            <DialogDescription>
              Choose a new role for <strong>{roleTarget?.name}</strong> ({roleTarget?.email}). The change takes
              effect immediately and the user is notified.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>New role</Label>
              <Select value={newRole} onValueChange={(value) => setNewRole(value as UserRole)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {ROLE_OPTIONS.find((option) => option.value === newRole)?.description}
              </p>
            </div>

            {newRole === "admin" ? (
              <p className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                <ShieldCheck className="mt-0.5 size-4 shrink-0" />
                Administrators have full control over the platform. Only grant this role to people you trust.
              </p>
            ) : null}

            {roleError ? (
              <p role="alert" className="rounded-lg border border-destructive/25 bg-red-50 px-3 py-2 text-sm text-red-700">
                {roleError}
              </p>
            ) : null}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleTarget(null)} disabled={savingRole}>
              Cancel
            </Button>
            <Button onClick={handleChangeRole} disabled={savingRole}>
              {savingRole ? <Spinner /> : <UserCog />} Update Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
