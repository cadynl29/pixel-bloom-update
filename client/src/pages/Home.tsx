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
        title="Pixel Bloom | #1 Creative Production & Marketing Agency in Ghana | Be Different"
        description="Pixel Bloom is Ghana's #1 creative production and marketing agency in Accra. Award-winning brand photography, cinematic video production, digital marketing, web design, and the BLOOM Framework. Be Different."
        keywords="creative agency Ghana, best marketing agency Ghana, production company Accra, brand photography Ghana, video production Accra, digital marketing agency Ghana, web design Ghana, branding agency Accra, Pixel Bloom, creative production Africa, photography studio Ghana, social media marketing Ghana, commercial photography Accra, advertising agency Ghana"
        canonical="/"
        jsonLd={[
          createOrganizationSchema(),
          createLocalBusinessSchema(),
          createWebSiteSchema(),
          createFAQSchema([
            { question: 'What services does Pixel Bloom offer?', answer: 'Pixel Bloom offers brand photography, video production, digital marketing, social media management, web design, brand strategy, music production, and the proprietary BLOOM Framework for brand storytelling.' },
            { question: 'Where is Pixel Bloom located?', answer: 'Pixel Bloom is based in Accra, Ghana, and serves clients across West Africa and internationally.' },
            { question: 'How do I book a session with Pixel Bloom?', answer: 'You can book a session through our Production Hub page or contact us directly via our Contact page. We offer photography, video, and music studio bookings.' },
            { question: 'What is the BLOOM Framework?', answer: 'The BLOOM Framework is Pixel Bloom\'s proprietary brand storytelling methodology: Break the Pattern, Locate the Pain, Offer Reframing, Optimize Identity, Move to Action.' },
            { question: 'Does Pixel Bloom work with international clients?', answer: 'Yes, Pixel Bloom works with clients in Ghana, across West Africa, and internationally. We offer remote consultation and can travel for productions.' },
            { question: 'What industries does Pixel Bloom serve?', answer: 'Pixel Bloom serves clients in FMCG, fashion, hospitality, technology, healthcare, finance, entertainment, and more across Ghana and Africa.' },
          ]),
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
