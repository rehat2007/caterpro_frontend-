"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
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

const SERVICE_LINKS = [
  { label: "Wedding Catering", slug: "wedding-catering" },
  { label: "Corporate Catering", slug: "corporate-catering" },
  { label: "Birthday Party Catering", slug: "birthday-party-catering" },
  { label: "Outdoor Event Catering", slug: "outdoor-event-catering" },
  { label: "Family Gathering Catering", slug: "family-gathering-catering" },
];

const SOCIAL_LINKS = [
  { label: "Facebook", href: "https://facebook.com", icon: Facebook },
  { label: "Instagram", href: "https://instagram.com", icon: Instagram },
  { label: "LinkedIn", href: "https://linkedin.com", icon: Linkedin },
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
    <footer className="mt-auto bg-espresso text-cream/75">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Top: brand + link columns */}
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandLogo variant="light" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/65">
              CaterPro brings catering businesses and event hosts together in one
              place — explore fixed-price packages, request bookings, track your
              event, and pay securely only after the service is delivered.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex size-9 items-center justify-center rounded-full border border-cream/15 text-cream/80 transition-colors hover:border-saffron hover:bg-saffron hover:text-espresso"
                >
                  {Icon ? <Icon className="size-4" /> : <XIcon className="size-3.5" />}
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold tracking-wide text-cream uppercase">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PUBLIC_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-saffron">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/partner" className="transition-colors hover:text-saffron">
                  Become a Partner
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold tracking-wide text-cream uppercase">
              Catering Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SERVICE_LINKS.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/packages?category=${service.slug}`}
                    className="transition-colors hover:text-saffron"
                  >
                    {service.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold tracking-wide text-cream uppercase">
              Get in Touch
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-saffron" />
                <span>hello@caterpro.com</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-saffron" />
                <span>+880 1700-000000</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-saffron" />
                <span>House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Newsletter (UI requirement only) */}
        <div className="mt-12 flex flex-col gap-4 rounded-2xl border border-cream/10 bg-cream/[0.04] p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="font-heading text-xl font-semibold text-cream">
              Fresh catering ideas in your inbox
            </h3>
            <p className="mt-1 text-sm text-cream/60">
              Seasonal menus, event tips and partner offers — no spam, ever.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="flex w-full gap-2 md:w-auto md:min-w-[360px]">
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
              className="h-10 border-cream/15 bg-cream/10 text-cream placeholder:text-cream/40 focus-visible:border-saffron focus-visible:ring-saffron/30"
            />
            <Button type="submit" className="h-10 shrink-0 bg-saffron px-4 text-espresso hover:bg-saffron/90">
              Subscribe <ArrowRight />
            </Button>
          </form>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-cream/10 pt-6 text-xs text-cream/50 sm:flex-row">
          <p>© {new Date().getFullYear()} CaterPro. All rights reserved.</p>
          <p>Catering Service Management Platform · Pay after service completion</p>
        </div>
      </div>
    </footer>
  );
}
