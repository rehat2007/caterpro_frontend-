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
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-espresso p-10 text-cream lg:flex xl:p-14">
        <Image
          src={AUTH_IMAGE}
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/70 to-espresso/40" />
        <div className="pattern-dots pointer-events-none absolute top-10 right-10 size-32 text-cream/15" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-saffron/20 blur-3xl" />
        <div className="pattern-dots pointer-events-none absolute top-10 right-10 size-32 text-cream/15" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-saffron/20 blur-3xl" />

        <div className="relative">
          <BrandLogo variant="light" href="/" />
        </div>

        <div className="relative max-w-md">
          <p className="text-xs font-semibold tracking-[0.2em] text-saffron uppercase">
            Catering, simplified
          </p>
          <h2 className="mt-3 font-heading text-3xl leading-tight font-semibold text-balance xl:text-4xl">
            Every unforgettable event starts with a great meal.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-cream/70">
            Explore fixed-price catering packages from verified professionals, request
            bookings for your events, and pay only after the service is delivered.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2 text-xs font-medium text-cream/85">
            {["Fixed-price packages", "Pay after completion", "PDF quotations"].map((item) => (
              <li key={item} className="rounded-full border border-cream/15 bg-cream/5 px-3 py-1.5 backdrop-blur">
                {item}
              </li>
            ))}
          </ul>
          <ul className="mt-6 flex flex-wrap gap-2 text-xs font-medium text-cream/85">
            {["Fixed-price packages", "Pay after completion", "PDF quotations"].map((item) => (
              <li key={item} className="rounded-full border border-cream/15 bg-cream/5 px-3 py-1.5 backdrop-blur">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-cream/50">
          © {new Date().getFullYear()} CaterPro. All rights reserved.
        </p>
      </aside>

      <main className="relative flex flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-saffron/10 blur-3xl" />
        <div className="mb-8 lg:hidden">
          <BrandLogo />
        </div>
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
