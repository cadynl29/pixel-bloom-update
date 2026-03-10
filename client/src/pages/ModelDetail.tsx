import { useState } from "react";
import { useParams, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, X, ChevronLeft, ChevronRight } from "lucide-react";
import SEO, { createBreadcrumbSchema } from "@/components/SEO";

export default function ModelDetail() {
  const { id } = useParams<{ id: string }>();
  const modelId = parseInt(id || "0");
  const { data: model, isLoading } = trpc.models.getById.useQuery({ id: modelId });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Combine profile image + gallery images
  const allImages = model
    ? [
        ...(model.profileImage ? [{ url: model.profileImage, caption: "Profile" }] : []),
        ...(model.gallery?.map((g: any) => ({ url: g.imageUrl, caption: g.caption || "" })) ?? []),
      ]
    : [];

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const navigateLightbox = (dir: number) => {
    setLightboxIndex((prev) => (prev + dir + allImages.length) % allImages.length);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <Navigation />
        <div className="pt-32 pb-20 container">
          <div className="animate-pulse">
            <div className="h-8 w-48 bg-neutral-200 rounded mb-8" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="aspect-[3/4] bg-neutral-100 rounded-xl" />
              <div className="space-y-4">
                <div className="h-10 w-64 bg-neutral-200 rounded" />
                <div className="h-6 w-32 bg-neutral-100 rounded" />
                <div className="h-24 bg-neutral-100 rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!model) {
    return (
      <div className="min-h-screen bg-white">
        <Navigation />
        <div className="pt-32 pb-20 container text-center">
          <h1 className="text-3xl font-bold mb-4">Model Not Found</h1>
          <Link href="/models">
            <span className="text-purple-600 hover:underline cursor-pointer">Back to Models</span>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const stats = [
    { label: "Height", value: model.height },
    { label: "Weight", value: model.weight },
    { label: "Eye", value: model.eyeColor },
    { label: model.gender === "female" ? "Bust" : "Chest", value: model.bustChest },
    { label: "Waist", value: model.waist },
    { label: "Shoe", value: model.shoe },
    { label: "Hair", value: model.hairColor },
  ].filter((s) => s.value);

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <SEO
        title={`${model.name} - Model Profile`}
        description={model.bio ? model.bio.substring(0, 160) : `View ${model.name}'s professional model portfolio at Pixel Bloom. Based in Ghana, available for brand campaigns, fashion shoots, and commercial projects.`}
        keywords={`${model.name}, model Ghana, professional model Accra, ${model.gender} model Africa, brand campaign model`}
        canonical={`/models/${model.id}`}
        ogImage={model.profileImage || undefined}
        jsonLd={[
          createBreadcrumbSchema([{ name: 'Home', url: '/' }, { name: 'Models', url: '/models' }, { name: model.name, url: `/models/${model.id}` }]),
        ]}
      />
      <Navigation />

      {/* Back Button */}
      <div className="pt-24 md:pt-28 container">
        <Link href="/models">
          <span className="inline-flex items-center gap-2 text-sm text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer mb-6">
            <ArrowLeft className="w-4 h-4" />
            Back to Models
          </span>
        </Link>
      </div>

      {/* Model Profile */}
      <section className="container pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
          {/* Main Image */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div
              className="aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer group"
              onClick={() => openLightbox(0)}
            >
              <img
                src={model.profileImage || "/placeholder.jpg"}
                alt={model.name}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
              />
            </div>
          </motion.div>

          {/* Info Panel */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col justify-center"
          >
            <p className="text-sm uppercase tracking-[0.2em] text-purple-500 font-medium mb-2">
              {model.gender === "female" ? "Female" : "Male"} Model
            </p>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">{model.name}</h1>

            {model.bio && (
              <p className="text-neutral-600 mb-8 leading-relaxed">{model.bio}</p>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 mb-8">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="bg-neutral-50 rounded-xl p-4 text-center hover:bg-neutral-100 transition-colors"
                >
                  <p className="text-xs uppercase tracking-wider text-neutral-400 mb-1">{stat.label}</p>
                  <p className="text-lg font-bold text-neutral-900">{stat.value}</p>
                </div>
              ))}
            </div>

            {/* Contact CTA */}
            <Link href="/contact">
              <span className="inline-block bg-neutral-900 text-white px-8 py-3 rounded-full font-medium hover:bg-neutral-800 transition-colors cursor-pointer text-center">
                Book This Model
              </span>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Gallery - only show when there are actual gallery images */}
      {(model.gallery?.length ?? 0) > 0 && allImages.length > 1 && (
        <section className="container pb-20">
          <h2 className="text-2xl font-bold mb-6">Gallery</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
            {allImages.map((img, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.05 }}
                className="aspect-[3/4] rounded-xl overflow-hidden cursor-pointer group"
                onClick={() => openLightbox(index)}
              >
                <img
                  src={img.url}
                  alt={img.caption || model.name}
                  className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-700"
                />
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && allImages.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
            onClick={() => setLightboxOpen(false)}
          >
            {/* Close Button */}
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute top-4 right-4 z-50 text-white/70 hover:text-white transition-colors p-2"
            >
              <X className="w-8 h-8" />
            </button>

            {/* Navigation */}
            {allImages.length > 1 && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); navigateLightbox(-1); }}
                  className="absolute left-4 z-50 text-white/70 hover:text-white transition-colors p-2"
                >
                  <ChevronLeft className="w-10 h-10" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); navigateLightbox(1); }}
                  className="absolute right-4 z-50 text-white/70 hover:text-white transition-colors p-2"
                >
                  <ChevronRight className="w-10 h-10" />
                </button>
              </>
            )}

            {/* Image */}
            <motion.img
              key={lightboxIndex}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              src={allImages[lightboxIndex].url}
              alt={allImages[lightboxIndex].caption || model.name}
              className="max-h-[85vh] max-w-[90vw] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />

            {/* Counter */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/60 text-sm">
              {lightboxIndex + 1} / {allImages.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
