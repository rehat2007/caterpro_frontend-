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
      <Reveal className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.2em] text-paprika uppercase">Contact us</p>
        <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
          We&apos;d love to hear from you
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          Whether you&apos;re planning an event, interested in partnering with us, or just have a
          question about how CaterPro works — our team is ready to help.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-8 lg:grid-cols-[380px_1fr]">
        <div className="space-y-4">
          {CONTACT_INFO.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.label} delay={index * 0.06}>
                <div className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-saffron">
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
