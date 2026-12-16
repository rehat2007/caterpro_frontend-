import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { AiAssistantWidget } from "@/components/ai/ai-assistant-widget";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "CaterPro — Catering Service Management Platform",
    template: "%s | CaterPro",
  },
  description:
    "CaterPro connects you with professional catering businesses. Explore packages, request bookings for your events, and pay securely after the service is delivered.",
  keywords: ["catering", "event catering", "wedding catering", "CaterPro", "book caterers"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers>
          {children}
          {/* Floating AI Catering Assistant — available on public pages and dashboards */}
          <AiAssistantWidget />
        </Providers>
      </body>
    </html>
  );
}
