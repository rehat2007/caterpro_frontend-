import { Suspense } from "react";
import { AuthRedirectClient } from "@/components/auth/auth-redirect-client";

export const metadata = { title: "Signing in" };

export default function AuthRedirectPage() {
  return (
    <Suspense>
      <AuthRedirectClient />
    </Suspense>
  );
}
