"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImagePlus, RefreshCw, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/shared/spinner";
import { apiUploadImage, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

type UploadFolder = "packages" | "menu" | "avatars" | "categories";

interface ImageUploadFieldProps {
  value?: string;
  onChange: (url: string) => void;
  folder?: UploadFolder;
  label?: string;
  /** Compact = small square tile used for menu items. */
  compact?: boolean;
  className?: string;
}

/**
 * Image picker: uploads the selected file through POST /api/uploads/image
 * (Cloudinary in production, local disk in development) and returns the URL.
 */
export function ImageUploadField({
  value,
  onChange,
  folder = "packages",
  label = "Upload image",
  compact = false,
  className,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const response = await apiUploadImage<{ url: string }>(file, folder);
      onChange(response.data.url);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className={className}>
      {value ? (
        <div className={cn("group relative overflow-hidden rounded-xl border border-border bg-muted", compact ? "size-24" : "aspect-[16/10] w-full max-w-sm")}>
          <Image src={value} alt="Uploaded preview" fill sizes="360px" className="object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Remove image"
            className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-full bg-espresso/80 text-cream transition-colors hover:bg-espresso"
          >
            <X className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-lg bg-espresso/85 px-2.5 py-1.5 text-xs font-medium text-cream transition-colors hover:bg-espresso"
          >
            {uploading ? <Spinner className="size-3" /> : <RefreshCw className="size-3" />} Replace
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={cn(
            "flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-border bg-muted/40 text-muted-foreground transition-colors hover:border-foreground/40 hover:bg-accent/40 hover:text-foreground",
            compact ? "size-24" : "aspect-[16/10] w-full max-w-sm"
          )}
        >
          {uploading ? <Spinner className="size-5 text-saffron" /> : <ImagePlus className="size-5" />}
          <span className="px-2 text-center text-xs font-medium">
            {uploading ? "Uploading…" : compact ? "Add image" : label}
          </span>
          {!compact ? (
            <span className="text-[11px] text-muted-foreground/80">JPG, PNG or WebP · max 5 MB</span>
          ) : null}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFile}
      />

      {!compact && value ? (
        <p className="mt-1.5 text-xs text-muted-foreground">JPG, PNG or WebP · max 5 MB</p>
      ) : null}
    </div>
  );
}

/** Small convenience wrapper around a Button for uploading square thumbnails. */
export function UploadButton({
  onUploaded,
  folder = "menu",
  children = "Upload",
}: {
  onUploaded: (url: string) => void;
  folder?: UploadFolder;
  children?: React.ReactNode;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const response = await apiUploadImage<{ url: string }>(file, folder);
      onUploaded(response.data.url);
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Image upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      <Button type="button" variant="outline" size="sm" disabled={uploading} onClick={() => inputRef.current?.click()}>
        {uploading ? <Spinner /> : <ImagePlus />} {children}
      </Button>
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleFile} />
    </>
  );
}
