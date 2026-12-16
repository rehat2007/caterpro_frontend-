"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CalendarCheck2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Store,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Reveal } from "@/components/shared/reveal";
import { Spinner } from "@/components/shared/spinner";
import { apiGet, apiPost, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import type { UserRole } from "@/types";

interface MyPartnerRequest {
  _id: string;
  businessName: string;
  description: string;
  contactNumber: string;
  address: string;
  status: "pending" | "approved" | "rejected";
  adminNote: string;
  createdAt: string;
}

const applicationSchema = z.object({
  businessName: z.string().trim().min(2, "Business name must be at least 2 characters").max(80),
  description: z.string().trim().min(20, "Tell us about your business in at least 20 characters").max(1000),
  contactNumber: z.string().trim().min(5, "Enter a contact number (at least 5 characters)").max(30),
  address: z.string().trim().min(5, "Enter your business address or service area").max(250),
});

type ApplicationValues = z.infer<typeof applicationSchema>;

const BENEFITS = [
  { icon: Store, title: "A free partner storefront", text: "Publish fixed-price packages with photos, descriptions and full menus." },
  { icon: CalendarCheck2, title: "Organized booking requests", text: "Accept or decline requests and track every event from Confirmed to Completed." },
  { icon: Wallet, title: "Transparent payments", text: "Customers pay online after the event is completed — you never chase cash." },
];

const STEPS = [
  { icon: ClipboardCheck, title: "1. Apply", text: "Tell us about your catering business using the form on this page." },
  { icon: BadgeCheck, title: "2. Admin review", text: "Our team reviews your application and approves your partner account." },
  { icon: UtensilsCrossed, title: "3. Publish & grow", text: "Complete your business profile, publish packages and start receiving bookings." },
];

/**
 * /partner — "Become a Catering Partner" onboarding.
 * Guests are asked to sign in; customers apply; managers/admins are redirected to their dashboard.
 */
export function PartnerOnboarding() {
  const { data: session, isPending: sessionPending } = useSession();
  const role = (session?.user as { role?: string } | undefined)?.role as UserRole | undefined;
  const isActive = (session?.user as { isActive?: boolean } | undefined)?.isActive !== false;

  const user = session?.user;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <div className="grid items-start gap-10 lg:grid-cols-[1fr_440px]">
        {/* LEFT: pitch */}
        <div>
          <Reveal>
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-paprika uppercase">
              <span className="h-px w-6 bg-paprika/60" aria-hidden="true" /> Become a catering partner
            </p>
            <h1 className="mt-3 font-heading text-4xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-5xl">
              Put your catering business in front of event hosts
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
              Join CaterPro as a verified Catering Partner. List your fixed-price menus, manage requests and events
              from one dashboard, and get paid securely after each event is completed.
            </p>
          </Reveal>

          <div className="mt-8 space-y-4">
            {BENEFITS.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <Reveal key={benefit.title} delay={index * 0.07}>
                  <div className="group flex items-start gap-3.5 rounded-3xl border border-border bg-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-saffron/40 hover:shadow-warm-sm">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-secondary text-paprika ring-1 ring-saffron/20 transition-transform duration-300 group-hover:scale-105">
                      <Icon className="size-5" />
                    </span>
                    <div>
                      <p className="font-semibold">{benefit.title}</p>
                      <p className="mt-0.5 text-sm text-muted-foreground">{benefit.text}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={0.2}>
            <h2 className="mt-10 flex items-center gap-3 font-heading text-2xl font-semibold tracking-tight">
              How it works
            </h2>
            <span aria-hidden="true" className="mt-3 block h-1 w-10 rounded-full bg-gradient-to-r from-saffron to-paprika" />
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="rounded-2xl border border-border bg-card p-4 shadow-xs transition-colors hover:border-saffron/40">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-paprika">
                      <Icon className="size-4.5" />
                    </span>
                    <p className="mt-2 text-sm font-semibold">{step.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{step.text}</p>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>

        {/* RIGHT: application / status card */}
        <Reveal delay={0.1} className="lg:sticky lg:top-24">
          <Card className="gap-0 overflow-hidden py-0 shadow-warm-sm">
            <div className="h-1.5 w-full bg-gradient-to-r from-saffron via-paprika to-sage" />
            <CardHeader className="border-b border-border px-5 py-4">
              <CardTitle className="text-base">Catering Partner Application</CardTitle>
              <CardDescription>
                Catering Manager accounts are created only after approval by a CaterPro admin.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              {sessionPending ? (
                <div className="space-y-3">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-9 w-full" />
                  <Skeleton className="h-9 w-full" />
                  <Skeleton className="h-24 w-full" />
                </div>
              ) : !user ? (
                <div className="text-center">
                  <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent text-saffron">
                    <Store className="size-7" />
                  </span>
                  <h3 className="mt-4 font-heading text-xl font-semibold">Sign in to apply</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    Applications are linked to your CaterPro customer account so we can verify who you are. Sign in or
                    create a free account, then submit your business details.
                  </p>
                  <div className="mt-5 flex flex-col gap-2">
                    <Button asChild className="h-10">
                      <Link href="/login?next=/partner">
                        Sign in to Apply <ArrowRight />
                      </Link>
                    </Button>
                    <Button asChild variant="outline" className="h-10">
                      <Link href="/register?next=/partner">Create a Customer Account</Link>
                    </Button>
                  </div>
                </div>
              ) : role === "manager" ? (
                <div className="text-center">
                  <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                    <BadgeCheck className="size-7" />
                  </span>
                  <h3 className="mt-4 font-heading text-xl font-semibold">
                    {isActive ? "You're already a Catering Partner" : "Your partner account is inactive"}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {isActive
                      ? "Your account has Catering Manager access. Head to your dashboard to manage packages, bookings and events."
                      : "Your manager account has been deactivated by an administrator. Please contact the CaterPro team for help."}
                  </p>
                  {isActive ? (
                    <Button asChild className="mt-5 h-10">
                      <Link href="/dashboard/manager">
                        Open Manager Dashboard <ArrowRight />
                      </Link>
                    </Button>
                  ) : null}
                </div>
              ) : role === "admin" ? (
                <div className="text-center">
                  <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent text-saffron">
                    <BadgeCheck className="size-7" />
                  </span>
                  <h3 className="mt-4 font-heading text-xl font-semibold">You&apos;re signed in as an Admin</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Review partner applications and manage managers from the admin dashboard.
                  </p>
                  <Button asChild className="mt-5 h-10">
                    <Link href="/dashboard/admin/managers?tab=requests">
                      Open Partner Requests <ArrowRight />
                    </Link>
                  </Button>
                </div>
              ) : (
                <CustomerApplication userEmail={user.email} userName={user.name} userPhone={(user as { phone?: string }).phone ?? ""} />
              )}
            </CardContent>
          </Card>
        </Reveal>
      </div>
    </div>
  );
}

/** For signed-in customers: shows the application form or the latest application status. */
function CustomerApplication({ userEmail, userName, userPhone }: { userEmail: string; userName: string; userPhone: string }) {
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);

  const requestQuery = useQuery({
    queryKey: ["partner-request-me"],
    queryFn: () => apiGet<MyPartnerRequest | null>("/partner-requests/me").then((res) => res.data),
  });
  const latest = requestQuery.data ?? null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: { businessName: "", description: "", contactNumber: userPhone || "", address: "" },
  });

  async function onSubmit(values: ApplicationValues) {
    setFormError(null);
    try {
      await apiPost("/partner-requests", values);
      toast.success("Application submitted!", {
        description: "Our team will review your application. You'll get a notification once it's processed.",
      });
      reset();
      queryClient.invalidateQueries({ queryKey: ["partner-request-me"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "Could not submit your application. Please try again.";
      setFormError(message);
      toast.error(message);
    }
  }

  if (requestQuery.isPending) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  if (requestQuery.isError) {
    return (
      <div className="rounded-xl border border-destructive/25 bg-red-50 px-4 py-3 text-sm text-red-700">
        We couldn&apos;t check your application status. Please refresh the page to try again.
      </div>
    );
  }

  // Pending application under review
  if (latest?.status === "pending") {
    return (
      <div>
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <Clock className="size-7" />
        </span>
        <h3 className="mt-4 text-center font-heading text-xl font-semibold">Application under review</h3>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Thanks {userName.split(" ")[0]}! Our team is reviewing your application. You&apos;ll receive a notification
          and an email as soon as it&apos;s approved or if we need more details.
        </p>
        <dl className="mt-5 space-y-2.5 rounded-xl border border-border bg-background/60 p-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Status</dt>
            <dd><Badge className="border-0 bg-amber-100 text-amber-800 hover:bg-amber-100">Pending review</Badge></dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Business name</dt>
            <dd className="text-right font-medium">{latest.businessName}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Contact number</dt>
            <dd className="font-medium">{latest.contactNumber}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Submitted</dt>
            <dd className="font-medium">{format(new Date(latest.createdAt), "dd MMM yyyy")}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Description</dt>
            <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">{latest.description}</dd>
          </div>
        </dl>
        <p className="mt-4 rounded-xl bg-muted/70 p-3 text-xs text-muted-foreground">
          Applied with <span className="font-medium text-foreground">{userEmail}</span>. You can keep using your
          customer account normally while you wait.
        </p>
      </div>
    );
  }

  // Application form (first time, or re-applying after a rejection)
  return (
    <div>
      {latest?.status === "rejected" ? (
        <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">Your previous application wasn&apos;t approved</p>
            {latest.adminNote ? <p className="mt-0.5 text-xs">Note from our team: {latest.adminNote}</p> : null}
            <p className="mt-1 text-xs">You&apos;re welcome to update your details below and apply again.</p>
          </div>
        </div>
      ) : (
        <p className="mb-5 flex items-start gap-2 rounded-xl border border-saffron/30 bg-accent/60 p-3 text-xs leading-relaxed text-espresso">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-saffron" />
          Applying as <span className="font-semibold">{userName}</span> ({userEmail}). Once approved, your account is
          upgraded to a Catering Manager with a business profile.
        </p>
      )}

      {formError ? (
        <p role="alert" className="mb-4 rounded-xl border border-destructive/25 bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</p>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="partner-business">Business name</Label>
          <Input id="partner-business" placeholder="e.g. Royal Spice Caterers" aria-invalid={Boolean(errors.businessName)} {...register("businessName")} />
          {errors.businessName ? <p className="text-xs text-destructive">{errors.businessName.message}</p> : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="partner-contact">Contact number</Label>
          <Input id="partner-contact" type="tel" placeholder="e.g. 01711223344" aria-invalid={Boolean(errors.contactNumber)} {...register("contactNumber")} />
          {errors.contactNumber ? <p className="text-xs text-destructive">{errors.contactNumber.message}</p> : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="partner-address">Business address / service area</Label>
          <Input id="partner-address" placeholder="e.g. Banani, Dhaka — serving all of Dhaka city" aria-invalid={Boolean(errors.address)} {...register("address")} />
          {errors.address ? <p className="text-xs text-destructive">{errors.address.message}</p> : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="partner-description">About your catering business</Label>
          <Textarea
            id="partner-description"
            rows={4}
            placeholder="What do you cook? What events do you specialise in? Tell us about your experience..."
            aria-invalid={Boolean(errors.description)}
            {...register("description")}
          />
          {errors.description ? <p className="text-xs text-destructive">{errors.description.message}</p> : null}
        </div>

        <Button type="submit" className="h-10 w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Spinner /> Submitting application…
            </>
          ) : (
            <>
              Submit Partner Application <ArrowRight />
            </>
          )}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          Submitting an application doesn&apos;t change your role — an admin must approve it first.
        </p>
      </form>
    </div>
  );
}
