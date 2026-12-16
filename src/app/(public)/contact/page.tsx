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
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <Reveal className="max-w-2xl border-b border-border pb-6">
        <p className="text-[11px] font-semibold tracking-[0.16em] text-paprika uppercase">Contact us</p>
        <h1 className="mt-2 font-heading text-[2.1rem] leading-tight font-semibold tracking-tight sm:text-[2.5rem]">
          We&apos;d love to hear from you
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
          Whether you&apos;re planning an event, interested in partnering with us, or just have a
          question about how CaterPro works — our team is ready to help.
        </p>
      </Reveal>

      <div className="mt-8 grid gap-10 lg:grid-cols-[360px_1fr] lg:gap-14">
        <dl className="h-fit border-t border-border">
          {CONTACT_INFO.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.label} delay={index * 0.04}>
                <div className="flex items-start gap-3.5 border-b border-border py-4">
                  <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <dt className="text-[12px] font-medium text-muted-foreground">{item.label}</dt>
                    <dd className="mt-0.5 text-sm font-medium break-words">{item.value}</dd>
                    <dd className="mt-0.5 text-xs text-muted-foreground">{item.hint}</dd>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </dl>

        <Reveal delay={0.08}>
          <ContactForm />
        </Reveal>
      </div>
    </section>
  );
}
