import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { motion, AnimatePresence } from "framer-motion";
import SEO, { createBreadcrumbSchema } from "@/components/SEO";

type Gender = "all" | "female" | "male";

export default function Models() {
  const { data: models, isLoading } = trpc.models.getAll.useQuery();
  const [filter, setFilter] = useState<Gender>("all");
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const filtered = models?.filter(m => filter === "all" || m.gender === filter) ?? [];

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <SEO
        title="Models - Professional Talent Roster"
        description="Browse Pixel Bloom's professional model roster. Our diverse talent pool includes experienced male and female models for brand campaigns, fashion shoots, commercials, and events in Ghana and across Africa."
        keywords="models Ghana, professional models Accra, talent agency Ghana, fashion models Africa, brand campaign models, commercial models Ghana"
        canonical="/models"
        jsonLd={[
          createBreadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Models', url: '/models' }]),
        ]}
      />
      <Navigation />

      {/* Hero Banner */}
      <section className="relative bg-neutral-900 text-white pt-32 pb-20 md:pt-40 md:pb-28">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 via-transparent to-pink-900/40" />
        </div>
        <div className="container relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl"
          >
            <p className="text-sm uppercase tracking-[0.3em] text-purple-400 mb-4 font-medium">Our Talent</p>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
              Meet Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">Models</span>
            </h1>
            <p className="text-lg text-neutral-300 max-w-xl">
              Discover our diverse roster of talented models ready to bring your creative vision to life.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="sticky top-0 z-30 bg-white/90 backdrop-blur-lg border-b border-neutral-200">
        <div className="container py-4">
          <div className="flex items-center gap-2">
            {(["all", "female", "male"] as Gender[]).map((g) => (
              <button
                key={g}
                onClick={() => setFilter(g)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  filter === g
                    ? "bg-neutral-900 text-white shadow-lg"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                {g === "all" ? "All Models" : g === "female" ? "Women" : "Men"}
              </button>
            ))}
            <span className="ml-auto text-sm text-neutral-400">
              {filtered.length} model{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </section>

      {/* Models Grid */}
      <section className="py-16 md:py-24">
        <div className="container">
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[3/4] bg-neutral-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-neutral-400 text-lg">No models found in this category.</p>
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filtered.map((model, index) => (
                  <motion.div
                    key={model.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                  >
                    <Link href={`/models/${model.id}`}>
                      <div
                        className="group relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer"
                        onMouseEnter={() => setHoveredId(model.id)}
                        onMouseLeave={() => setHoveredId(null)}
                      >
                        {/* Image */}
                        <img
                          src={model.profileImage || "/placeholder.jpg"}
                          alt={`${model.name} - Professional Model at Pixel Bloom Ghana`}
                          className={`w-full h-full object-cover object-top transition-all duration-700 ${
                            hoveredId === model.id ? "scale-110" : "scale-100"
                          }`}
                        />

                        {/* Gradient Overlay */}
                        <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-500 ${
                          hoveredId === model.id ? "opacity-100" : "opacity-60"
                        }`} />

                        {/* Info */}
                        <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5">
                          <h3 className="text-white font-bold text-base md:text-lg leading-tight mb-1">
                            {model.name}
                          </h3>
                          <div className={`flex items-center gap-3 text-xs text-neutral-300 transition-all duration-500 ${
                            hoveredId === model.id ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 md:opacity-0"
                          }`}>
                            {model.height && <span>{model.height}</span>}
                            {model.bustChest && <span>Bust/Chest: {model.bustChest}</span>}
                            {model.waist && <span>Waist: {model.waist}</span>}
                          </div>
                        </div>

                        {/* View Profile Badge */}
                        <div className={`absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-neutral-900 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-500 ${
                          hoveredId === model.id ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
                        }`}>
                          View Profile
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-neutral-900 text-white py-20">
        <div className="container text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Want to Join Our Roster?</h2>
          <p className="text-neutral-400 mb-8 max-w-lg mx-auto">
            We're always looking for fresh faces. Get in touch with us to start your modeling journey.
          </p>
          <Link href="/contact">
            <span className="inline-block bg-white text-neutral-900 px-8 py-3 rounded-full font-medium hover:bg-neutral-100 transition-colors cursor-pointer">
              Apply Now
            </span>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
