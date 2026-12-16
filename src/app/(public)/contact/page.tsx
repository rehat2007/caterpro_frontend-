import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { Reveal } from "@/components/shared/reveal";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Questions about CaterPro? Reach out to our team by form, email or phone.",
};

const CONTACT_INFO = [
  {
    icon: Mail,
    label: "Email us",
    value: "hello@caterpro.com",
    hint: "We reply within one business day",
  },
  {
    icon: Phone,
    label: "Call us",
    value: "+880 1700-000000",
    hint: "Saturday – Thursday, 9:00 – 18:00",
  },
  {
    icon: MapPin,
    label: "Visit our office",
    value: "House 12, Road 5, Dhanmondi, Dhaka 1205",
    hint: "Bangladesh",
  },
  {
    icon: Clock,
    label: "Support hours",
    value: "Sat – Thu · 9:00 AM – 6:00 PM",
    hint: "Closed on Fridays and public holidays",
  },
];

export default function ContactPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] border border-border bg-card px-6 py-8 shadow-sm sm:px-9 sm:py-10">
          <div className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-saffron/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-10 size-56 rounded-full bg-paprika/10 blur-3xl" />
          <div className="pattern-dots pointer-events-none absolute top-6 right-8 hidden size-24 text-saffron/50 md:block" />
          <div className="relative max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-paprika uppercase">
              <span className="h-px w-6 bg-paprika/60" aria-hidden="true" /> Contact us
            </p>
            <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
              We&apos;d love to hear from you
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Whether you&apos;re planning an event, interested in partnering with us, or just have a
              question about how CaterPro works — our team is ready to help.
            </p>
          </div>
        </div>
      </Reveal>

      <div className="mt-12 grid gap-8 lg:grid-cols-[380px_1fr]">
        <div className="space-y-4">
          {CONTACT_INFO.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.label} delay={index * 0.06}>
                <div className="group flex items-start gap-4 rounded-3xl border border-border bg-card p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-saffron/40 hover:shadow-warm-sm">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-secondary text-paprika ring-1 ring-saffron/20">
                    <Icon className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{item.label}</p>
                    <p className="mt-0.5 font-semibold break-words">{item.value}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{item.hint}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={0.1}>
          <ContactForm />
        </Reveal>
      </div>
    </section>
  );
}
