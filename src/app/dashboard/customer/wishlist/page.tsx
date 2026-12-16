import type { Metadata } from "next";
import { WishlistGrid } from "@/components/packages/wishlist-grid";

export const metadata: Metadata = { title: "Saved Packages" };

export default function CustomerWishlistPage() {
  return <WishlistGrid />;
}
