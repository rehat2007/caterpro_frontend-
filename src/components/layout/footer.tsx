"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/shared/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PUBLIC_NAV_LINKS } from "@/lib/constants";

/** X (formerly Twitter) logo — the new mark, not the old bird. */
function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

/** Brand icons are drawn inline because the icon library no longer ships social logos. */
function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.25-1.5 1.55-1.5h1.55V4.4c-.3-.04-1.2-.13-2.3-.13-2.3 0-3.85 1.4-3.85 3.95v2.28H8v3h2.45V21h3.05z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" className={className}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="3.8" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M6.94 8.5H4.2V20h2.74V8.5zM5.57 4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zM20 13.3c0-3-1.6-4.4-3.74-4.4-1.72 0-2.5.95-2.93 1.62V8.5h-2.74V20h2.74v-6.1c0-1.62.3-3.18 2.3-3.18 1.97 0 2 1.84 2 3.28V20H20v-6.7z" />
    </svg>
  );
}

const SERVICE_LINKS = [
  { label: "Wedding Catering", slug: "wedding-catering" },
  { label: "Corporate Catering", slug: "corporate-catering" },
  { label: "Birthday Party Catering", slug: "birthday-party-catering" },
  { label: "Outdoor Event Catering", slug: "outdoor-event-catering" },
  { label: "Family Gathering Catering", slug: "family-gathering-catering" },
];

const SOCIAL_LINKS = [
  { label: "Facebook", href: "https://facebook.com", icon: FacebookIcon },
  { label: "Instagram", href: "https://instagram.com", icon: InstagramIcon },
  { label: "LinkedIn", href: "https://linkedin.com", icon: LinkedInIcon },
  { label: "X", href: "https://x.com", icon: null },
];

/** Professional site footer: brand, links, contact, socials, newsletter UI + copyright. */
export function Footer() {
  const [email, setEmail] = useState("");

  function handleNewsletter(event: React.FormEvent) {
    event.preventDefault();
    if (!email.trim()) return;
    // UI-only requirement: we show a confirmation but don't store the address.
    toast.success("Thanks for subscribing!", {
      description: "Newsletter sign-up is a demo in this version.",
    });
    setEmail("");
  }

  return (
    <footer className="mt-auto bg-espresso text-cream/70">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Top: brand + link columns */}
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandLogo variant="light" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/60">
              CaterPro brings catering businesses and event hosts together in one place — explore
              fixed-price packages, request bookings, track your event, and pay securely only after
              the service is delivered.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex size-8 items-center justify-center rounded-md border border-cream/15 text-cream/70 transition-colors hover:border-cream/40 hover:bg-cream/10 hover:text-cream"
                >
                  {Icon ? <Icon className="size-3.5" /> : <XIcon className="size-3" />}
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold tracking-[0.16em] text-cream/45 uppercase">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PUBLIC_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-cream">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/partner" className="transition-colors hover:text-cream">
                  Become a Partner
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold tracking-[0.16em] text-cream/45 uppercase">
              Catering Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SERVICE_LINKS.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/packages?category=${service.slug}`}
                    className="transition-colors hover:text-cream"
                  >
                    {service.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold tracking-[0.16em] text-cream/45 uppercase">
              Get in Touch
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-cream/40" />
                <span>hello@caterpro.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-cream/40" />
                <span>+880 1700-000000</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-cream/40" />
                <span>House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Newsletter (UI requirement only) */}
        <div className="mt-12 flex flex-col gap-4 border-t border-cream/10 pt-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="font-heading text-lg font-semibold text-cream">
              Fresh catering ideas in your inbox
            </h3>
            <p className="mt-1 text-sm text-cream/55">
              Seasonal menus, event tips and partner offers — no spam, ever.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="flex w-full gap-2 md:w-auto md:min-w-[340px]">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <Input
              id="newsletter-email"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-10 border-cream/15 bg-cream/5 text-cream shadow-none placeholder:text-cream/35 focus-visible:border-cream/40 focus-visible:ring-cream/10"
            />
            <Button type="submit" className="h-10 shrink-0 bg-saffron px-4 text-espresso hover:bg-saffron/90">
              Subscribe <ArrowRight />
            </Button>
          </form>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-cream/10 pt-6 text-xs text-cream/45 sm:flex-row">
          <p>© {new Date().getFullYear()} CaterPro. All rights reserved.</p>
          <p>Catering Service Management Platform · Pay after service completion</p>
        </div>
      </div>
    </footer>
  );
}
