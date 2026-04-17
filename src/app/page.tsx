import { LandingCtaFinal } from "@/components/landing/cta-final";
import { LandingFaq } from "@/components/landing/faq";
import { LandingFooter } from "@/components/landing/footer";
import { LandingHero } from "@/components/landing/hero";
import { LandingHowItWorks } from "@/components/landing/how-it-works";
import { LandingNavbar } from "@/components/landing/navbar";
import { LandingServices } from "@/components/landing/services";
import { LandingStats } from "@/components/landing/stats";
import { LandingTestimonials } from "@/components/landing/testimonials";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <LandingNavbar />
      <main className="flex-1">
        <LandingHero />
        <LandingStats />
        <LandingServices />
        <LandingHowItWorks />
        <LandingTestimonials />
        <LandingFaq />
        <LandingCtaFinal />
      </main>
      <LandingFooter />
    </div>
  );
}
