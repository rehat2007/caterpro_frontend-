import { Suspense } from "react";
import type { Metadata } from "next";
import { Spinner } from "@/components/shared/spinner";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your CaterPro account to manage bookings, events and payments.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-10">
          <Spinner className="size-6 text-saffron" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
