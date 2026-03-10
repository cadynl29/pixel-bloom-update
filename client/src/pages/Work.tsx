import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import WorkComponent from "@/components/Work";
import { useEffect } from "react";
import SEO, { createBreadcrumbSchema } from "@/components/SEO";

export default function WorkPage() {
  useEffect(() => {
    // Title set via SEO component
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <SEO
        title="Our Work - Portfolio & Case Studies"
        description="Explore Pixel Bloom's portfolio of creative productions, brand campaigns, commercial photography, video productions, and digital marketing projects for leading brands in Ghana and Africa."
        keywords="creative portfolio Ghana, brand campaigns Africa, video production portfolio, photography portfolio Accra, marketing case studies, commercial production Ghana"
        canonical="/work"
        jsonLd={[
          createBreadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Work', url: '/work' }]),
        ]}
      />
      <Navigation />
      <main className="flex-grow pt-32">
        <div className="container px-4 md:px-8 mb-12">
          <h1 className="font-display font-bold text-4xl md:text-7xl mb-6">Selected Works</h1>
          <p className="text-lg md:text-xl text-white/70 max-w-3xl leading-relaxed">
            A showcase of our finest productions and campaigns. From high-energy commercials to immersive brand experiences.
          </p>
        </div>
        <WorkComponent />
      </main>
      <Footer />
    </div>
  );
}
