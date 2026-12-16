"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/shared/spinner";
import { apiPost, ApiError } from "@/lib/api";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.email("Enter a valid email address"),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters").max(120),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(1500),
});

type ContactValues = z.infer<typeof contactSchema>;

/** Contact Us form — stores the message through POST /api/contact. */
export function ContactForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  async function onSubmit(values: ContactValues) {
    setFormError(null);
    setSent(false);
    try {
      const response = await apiPost<{ message: string }>("/contact", values, { auth: false });
      toast.success("Message sent!", { description: "Our team will get back to you soon." });
      setSent(true);
      reset();
      void response;
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Could not send your message. Please try again.";
      setFormError(message);
      toast.error(message);
    }
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-saffron via-paprika to-sage" />
      <h2 className="font-heading text-2xl font-semibold tracking-tight">Send us a message</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Fill in the form and our team will reply within one business day.
      </p>

      {formError ? (
        <div role="alert" className="mt-5 flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      {sent ? (
        <div role="status" className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          <span>Thanks for reaching out! Your message has been received — we&apos;ll be in touch soon.</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="contact-name">Your name</Label>
            <Input id="contact-name" placeholder="e.g. Tanvir Ahmed" aria-invalid={Boolean(errors.name)} {...register("name")} />
            {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="contact-email">Email address</Label>
            <Input id="contact-email" type="email" placeholder="you@example.com" aria-invalid={Boolean(errors.email)} {...register("email")} />
            {errors.email ? <p className="text-xs text-destructive">{errors.email.message}</p> : null}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="contact-subject">Subject</Label>
          <Input id="contact-subject" placeholder="How can we help?" aria-invalid={Boolean(errors.subject)} {...register("subject")} />
          {errors.subject ? <p className="text-xs text-destructive">{errors.subject.message}</p> : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="contact-message">Message</Label>
          <Textarea
            id="contact-message"
            rows={5}
            placeholder="Tell us about your question, event or feedback..."
            aria-invalid={Boolean(errors.message)}
            {...register("message")}
          />
          {errors.message ? <p className="text-xs text-destructive">{errors.message.message}</p> : null}
        </div>

        <Button type="submit" className="h-11 px-6" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Spinner /> Sending…
            </>
          ) : (
            <>
              <Send /> Send Message
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
