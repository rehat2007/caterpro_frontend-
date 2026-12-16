import { Suspense } from "react";
import type { Metadata } from "next";
import { Spinner } from "@/components/shared/spinner";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a free CaterPro customer account to book catering for your events.",
};

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-10">
          <Spinner className="size-6 text-saffron" />
        </div>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
