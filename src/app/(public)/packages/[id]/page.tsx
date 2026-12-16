import type { Metadata } from "next";
import { PackageDetails } from "@/components/packages/package-details";

export const metadata: Metadata = {
  title: "Package Details",
  description: "See everything included in this CaterPro catering package before requesting a booking.",
};

/** /packages/[id] — awaits the dynamic route param and renders the client details view. */
export default async function PackageDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PackageDetails id={id} />;
}
