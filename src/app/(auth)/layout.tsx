import Image from "next/image";
import { BrandLogo } from "@/components/shared/brand-logo";

const AUTH_IMAGE =
  "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1400&q=80";

/**
 * Split-screen layout for Login / Register:
 * brand story on the left (desktop), form on the right.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-espresso p-10 text-cream lg:flex xl:p-14">
        <Image
          src={AUTH_IMAGE}
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-espresso/55" />

        <div className="relative">
          <BrandLogo variant="light" href="/" />
        </div>

        <div className="relative max-w-md">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-saffron uppercase">
            Catering, simplified
          </p>
          <h2 className="mt-3 font-heading text-[2rem] leading-[1.15] font-semibold tracking-tight text-balance xl:text-[2.4rem]">
            Every unforgettable event starts with a great meal.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-cream/65">
            Explore fixed-price catering packages from verified professionals, request bookings for
            your events, and pay only after the service is delivered.
          </p>
        </div>

        <p className="relative text-xs text-cream/40">
          © {new Date().getFullYear()} CaterPro. All rights reserved.
        </p>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="mb-10 lg:hidden">
          <BrandLogo />
        </div>
        <div className="w-full max-w-[400px]">{children}</div>
      </main>
    </div>
  );
}
