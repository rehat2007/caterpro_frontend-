import type { Metadata } from "next";
import { PartnerOnboarding } from "@/components/shared/partner-onboarding";

export const metadata: Metadata = {
  title: "Become a Catering Partner",
  description:
    "Join CaterPro as a catering partner. Apply to become a Catering Manager, publish fixed-price packages and manage bookings from one dashboard.",
};

/** /partner — Apply → Admin approves onboarding page. */
export default function PartnerPage() {
  return <PartnerOnboarding />;
}
