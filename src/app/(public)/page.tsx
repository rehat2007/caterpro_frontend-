import { CategoriesSection } from "@/components/home/categories-section";
import { FaqSection } from "@/components/home/faq-section";
import { FeaturedPackages } from "@/components/home/featured-packages";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { PartnerCta } from "@/components/home/partner-cta";
import { TestimonialsSection } from "@/components/home/testimonials-section";
import { WhyChoose } from "@/components/home/why-choose";

/** CaterPro landing page — static storytelling + dynamic sections from the API. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedPackages />
      <HowItWorks />
      <CategoriesSection />
      <WhyChoose />
      <TestimonialsSection />
      <FaqSection />
      <PartnerCta />
    </>
  );
}
