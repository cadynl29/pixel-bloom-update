import Navigation from "@/components/Navigation";
import SplitHero from "@/components/SplitHero";
import Services from "@/components/Services";
import Work from "@/components/Work";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import Testimonials from "@/components/Testimonials";
import SEO, { createOrganizationSchema, createLocalBusinessSchema, createWebSiteSchema, createFAQSchema } from "@/components/SEO";
import FAQ from "@/components/FAQ";
import { useHeroSection, usePageSection } from "@/hooks/useCMSContent";

export default function Home() {
  const { hero } = useHeroSection('home');
  const { section: introSection } = usePageSection('home', 'services_intro');

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-white">
      <SEO
        title="Pixel Bloom | Creative Production & Marketing Agency in Accra, Ghana"
        description="Pixel Bloom is a leading creative production and marketing agency in Accra, Ghana. We specialize in brand photography, video production, digital marketing, web design, and strategic brand development."
        keywords="creative agency Ghana, production company Accra, brand photography, video production, digital marketing, web design, marketing agency Ghana, Pixel Bloom"
        canonical="/"
        jsonLd={[
          createOrganizationSchema(),
          createLocalBusinessSchema(),
          createWebSiteSchema(),
        ]}
      />
      <Navigation />

      <main>
        <SplitHero
          heading={hero?.heading}
          subheading={hero?.subheading}
          description={hero?.description}
          ctaText={hero?.ctaText}
          ctaLink={hero?.ctaLink}
        />

        {/* Intro Statement Section */}
        <section className="py-16 md:py-32 container px-4 md:px-8">
          <div className="max-w-4xl mx-auto text-center space-y-6 md:space-y-8">
            <p className="font-display text-2xl sm:text-3xl md:text-5xl leading-tight font-medium">
              {introSection?.description || '"We don\'t just make things look good. We make them work. Blending high-end production with data-driven marketing strategies."'}
            </p>
            <div className="w-16 md:w-24 h-1 bg-primary mx-auto" />
          </div>
        </section>

        <Services />
        <Work homepageOnly={true} />
        <Testimonials />
        <FAQ />

        {/* CTA Section */}
        <section className="py-16 md:py-32 bg-secondary/30">
          <div className="container px-4 md:px-8 text-center space-y-8 md:space-y-10">
            <h2 className="font-display font-bold text-4xl md:text-7xl tracking-tighter">
              Ready to Bloom?
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Let's create something extraordinary together. Whether you need a full-scale production or a targeted marketing campaign.
            </p>
            <Link href="/contact">
              <Button size="lg" className="h-14 md:h-16 px-8 md:px-10 text-base md:text-lg rounded-none min-h-[56px]">
                Start Your Project
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
