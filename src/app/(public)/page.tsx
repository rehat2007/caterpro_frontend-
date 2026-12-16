import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { PartnerCta } from "@/components/home/partner-cta";
import { WhyChoose } from "@/components/home/why-choose";

/**
 * CaterPro landing page.
 * Dynamic sections (featured packages, categories, testimonials) are added in Phase 5.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <WhyChoose />
      <PartnerCta />
    </>
  );
}
