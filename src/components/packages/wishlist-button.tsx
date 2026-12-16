"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiGet, apiPost, ApiError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  packageId: string;
  /** `icon` = round heart over a card image, `button` = outlined button with a label. */
  variant?: "icon" | "button";
  className?: string;
}

/**
 * Save / remove a package from the wishlist. Only rendered for signed-in
 * customers — guests and other roles see nothing.
 */
export function WishlistButton({ packageId, variant = "icon", className }: WishlistButtonProps) {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const isCustomer = Boolean(session) && (session?.user as { role?: string } | undefined)?.role === "customer";

  const idsQuery = useQuery({
    queryKey: ["wishlist-ids"],
    queryFn: () => apiGet<string[]>("/wishlist/ids").then((res) => res.data),
    enabled: isCustomer,
    staleTime: 60_000,
    retry: false,
  });

  const saved = (idsQuery.data ?? []).includes(packageId);

  const mutation = useMutation({
    mutationFn: () => apiPost<{ saved: boolean }>(`/wishlist/${packageId}`),
    onSuccess: (res) => {
      const nowSaved = res.data.saved;
      queryClient.setQueryData<string[]>(["wishlist-ids"], (old) => {
        const list = old ?? [];
        return nowSaved
          ? list.includes(packageId)
            ? list
            : [...list, packageId]
          : list.filter((id) => id !== packageId);
      });
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success(nowSaved ? "Saved to your wishlist" : "Removed from your wishlist");
    },
    onError: (error) => {
      toast.error(error instanceof ApiError ? error.message : "Could not update your wishlist.");
    },
  });

  if (!isCustomer) return null;

  if (variant === "button") {
    return (
      <Button
        type="button"
        variant="outline"
        onClick={() => mutation.mutate()}
        disabled={mutation.isPending}
        className={className}
      >
        <Heart className={cn("size-4", saved && "fill-paprika text-paprika")} />
        {saved ? "Saved to Wishlist" : "Save to Wishlist"}
      </Button>
    );
  }

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        mutation.mutate();
      }}
      disabled={mutation.isPending}
      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
      title={saved ? "Remove from wishlist" : "Save to wishlist"}
      className={cn(
        "flex size-9 items-center justify-center rounded-full border border-border bg-card/95 shadow-sm backdrop-blur transition-colors hover:bg-accent",
        className
      )}
    >
      <Heart className={cn("size-4", saved ? "fill-paprika text-paprika" : "text-muted-foreground")} />
    </button>
  );
}
