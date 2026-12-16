"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Eye, EyeOff, LogIn } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/shared/spinner";
import { GoogleIcon } from "@/components/auth/google-icon";
import { authClient, signIn } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/api";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { loginSchema, type LoginValues } from "@/lib/validations/auth";
import { ROLE_HOME } from "@/lib/constants";
import { safeNextPath } from "@/lib/app-user";
import type { UserRole } from "@/types";

/** Email/password + Google sign-in form. Routes the user by role (or `?next=`). */
export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNextPath(searchParams.get("next"));

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    const { data, error } = await signIn.email({
      email: values.email.trim(),
      password: values.password,
    });

    if (error) {
      setFormError(getAuthErrorMessage(error));
      return;
    }

    clearTokenCache();
    const role = ((data?.user as { role?: string } | undefined)?.role ?? "customer") as UserRole;
    toast.success("Welcome back!", { description: "You are now signed in." });
    router.replace(next ?? ROLE_HOME[role] ?? "/");
    router.refresh();
  }

  async function handleGoogle() {
    setFormError(null);
    setGoogleLoading(true);
    const callbackURL = next
      ? `/auth/redirect?next=${encodeURIComponent(next)}`
      : "/auth/redirect";

    const result = await authClient.signIn.social({ provider: "google", callbackURL });
    if (result?.error) {
      const message = getAuthErrorMessage(result.error);
      setFormError(message);
      toast.error(message);
      setGoogleLoading(false);
    }
    // On success the browser is redirected to Google, so we keep the loading state.
  }

  return (
    <div>
      <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-paprika uppercase">
        <span className="h-px w-6 bg-paprika/60" aria-hidden="true" /> CaterPro Account
      </p>
      <h1 className="mt-3 font-heading text-3xl font-semibold tracking-tight">Welcome back</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Sign in to manage your bookings, events and payments.
      </p>

      {formError ? (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email ? <p className="text-xs text-destructive">{errors.email.message}</p> : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              className="pr-10"
              aria-invalid={Boolean(errors.password)}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password ? (
            <p className="text-xs text-destructive">{errors.password.message}</p>
          ) : null}
        </div>

        <Button type="submit" className="h-11 w-full" disabled={isSubmitting || googleLoading}>
          {isSubmitting ? (
            <>
              <Spinner /> Signing in…
            </>
          ) : (
            <>
              <LogIn /> Sign in
            </>
          )}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          or continue with
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button
        type="button"
        variant="outline"
        className="h-11 w-full"
        onClick={handleGoogle}
        disabled={isSubmitting || googleLoading}
      >
        {googleLoading ? <Spinner /> : <GoogleIcon className="size-4" />}
        Continue with Google
      </Button>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        New to CaterPro?{" "}
        <Link
          href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"}
          className="font-semibold text-paprika hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
