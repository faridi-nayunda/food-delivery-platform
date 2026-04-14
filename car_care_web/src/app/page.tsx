import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { ServiceShowcase } from "@/components/sections/service-showcase";
import { RoleFeatures } from "@/components/sections/role-features";
import { StatsCounter } from "@/components/sections/stats-counter";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Testimonials } from "@/components/sections/testimonials";
import { DownloadCta } from "@/components/sections/download-cta";
import { Faq } from "@/components/sections/faq";
import { ScrollProgressWrapper } from "@/components/layout/scroll-progress-wrapper";

export default function HomePage() {
  return (
    <>
      <ScrollProgressWrapper />
      <Header />
      <main>
        <Hero />
        <ServiceShowcase />
        <StatsCounter />
        <RoleFeatures />
        <HowItWorks />
        <Testimonials />
        <DownloadCta />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
