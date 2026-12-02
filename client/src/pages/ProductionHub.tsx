import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Camera, Video, Palette, Layers, CheckCircle2, Sparkles, Calendar, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { useMemo } from "react";
import SEO, { createBreadcrumbSchema } from "@/components/SEO";
import { trpc } from "@/lib/trpc";

interface BookingPackage {
  id: number;
  name: string;
  slug: string | null;
  associatedService: string | null;
  description: string | null;
  priceGHS: number | null;
  priceUSD: number | null;
  unit: string | null;
  duration: string | null;
  requiresTime: boolean | null;
  popular: boolean | null;
  isCustom: boolean | null;
  features: string | null;
  sortOrder: number | null;
}

const CATEGORY_META: Record<string, { blurb: string; icon: typeof Camera; short: string }> = {
  Photography: {
    blurb: "Professional photography for brands, products, and events",
    icon: Camera,
    short: "Photo",
  },
  "Video Production": {
    blurb: "Cinematic storytelling for brands and creators",
    icon: Video,
    short: "Video",
  },
  Design: {
    blurb: "Design work that makes your brand impossible to ignore",
    icon: Palette,
    short: "Design",
  },
};

function categoryKey(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

function parseFeatures(value: string | null): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.filter((f): f is string => typeof f === "string");
  } catch {
    /* plain text fallback */
  }
  return value.split("\n").map((f) => f.trim()).filter(Boolean);
}

function formatPrice(pkg: BookingPackage) {
  if (pkg.isCustom) return "Contact Us";
  const amount = pkg.priceGHS && pkg.priceGHS > 0 ? `GHS ${pkg.priceGHS.toLocaleString()}` : "";
  return amount || "Contact Us";
}

function ServiceCard({ service, category }: { service: BookingPackage; category: string }) {
  const features = parseFeatures(service.features);
  const isCustom = !!service.isCustom;
  const href = `/booking?service=${service.slug ?? service.id}&category=${encodeURIComponent(category)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <Card className="h-full hover:shadow-lg transition-shadow duration-300 relative overflow-hidden group">
        <div className="absolute top-4 right-4 z-10">
          {service.popular && <Badge className="bg-primary text-primary-foreground">Most Booked</Badge>}
          {!service.popular && isCustom && (
            <Badge variant="secondary" className="bg-secondary text-secondary-foreground">Custom</Badge>
          )}
          {!service.popular && !isCustom && service.unit && (
            <Badge variant="outline" className="bg-background/95 backdrop-blur-sm">{service.unit}</Badge>
          )}
        </div>

        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

        <CardHeader className="relative">
          <CardTitle className="text-xl mb-2">{service.name}</CardTitle>
          <CardDescription className="text-base">{service.description}</CardDescription>
        </CardHeader>

        <CardContent className="relative space-y-4">
          {features.length > 0 && (
            <div className="space-y-2">
              {features.map((feature, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-muted-foreground">{feature}</span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-4 border-t">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-2xl font-bold text-primary">{formatPrice(service)}</span>
              {!isCustom && service.unit && (
                <span className="text-sm text-muted-foreground">{service.unit}</span>
              )}
              {service.duration && (
                <span className="text-sm text-muted-foreground">· {service.duration}</span>
              )}
            </div>
          </div>
        </CardContent>

        <CardFooter className="relative">
          {isCustom ? (
            <Link href="/contact" className="w-full">
              <Button className="w-full group" variant="outline">
                Contact Us
                <Calendar className="ml-2 w-4 h-4 transition-transform group-hover:scale-110" />
              </Button>
            </Link>
          ) : (
            <Link href={href} className="w-full">
              <Button className="w-full group">
                Book Now
                <Calendar className="ml-2 w-4 h-4 transition-transform group-hover:scale-110" />
              </Button>
            </Link>
          )}
        </CardFooter>
      </Card>
    </motion.div>
  );
}

export default function ProductionHub() {
  const { data: packages, isLoading } = trpc.productionServices.getAll.useQuery({ activeOnly: true });

  const { categories, addOns } = useMemo(() => {
    const rows = (packages ?? []) as BookingPackage[];
    const groups = new Map<string, BookingPackage[]>();
    const extras: BookingPackage[] = [];
    for (const row of rows) {
      const key = row.associatedService || "Other";
      if (key === "Add-Ons") {
        extras.push(row);
        continue;
      }
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(row);
    }
    return { categories: Array.from(groups.entries()), addOns: extras };
  }, [packages]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO
        title="Production Hub - Photography & Video Studio in Accra"
        description="Book Pixel Bloom's professional production studios in Accra, Ghana. Photography studio, video production suite and design services with state-of-the-art equipment and an experienced crew."
        keywords="production studio Ghana, photography studio Accra, video production studio, studio rental Accra, professional production facilities"
        canonical="/production-hub"
        jsonLd={[
          createBreadcrumbSchema([{ name: "Home", url: "/" }, { name: "Production Hub", url: "/production-hub" }]),
        ]}
      />
      <Navigation variant="dark" />

      <main className="flex-grow pt-32">
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="container px-4 md:px-8 mb-20"
        >
          <div className="max-w-4xl">
            <div className="inline-flex items-center gap-2 bg-primary/10 rounded-full px-4 py-2 mb-6">
              <Sparkles className="w-5 h-5 text-primary" />
              <span className="text-sm font-semibold text-primary">Book a Session</span>
            </div>

            <h1 className="font-display font-bold text-5xl md:text-8xl mb-8 leading-[0.9]">
              Production <span className="text-primary">Hub</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl leading-relaxed mb-10">
              World-class production facilities and services. From photography and video to design, we bring your creative vision to life.
            </p>
            <div className="h-1 w-32 bg-primary"></div>
          </div>
        </motion.section>

        {/* Services Tabs */}
        <section className="container px-4 md:px-8 mb-32">
          {isLoading ? (
            <div className="flex justify-center py-24">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : categories.length === 0 ? (
            <div className="text-center py-24">
              <h2 className="font-display font-bold text-3xl mb-4">Packages coming soon</h2>
              <p className="text-muted-foreground mb-8">In the meantime, tell us what you need and we'll put a package together.</p>
              <Link href="/contact">
                <Button size="lg">Contact Us</Button>
              </Link>
            </div>
          ) : (
            <Tabs defaultValue={categories[0][0]} className="w-full">
              <TabsList
                className="grid w-full max-w-2xl mx-auto mb-12 h-auto p-1"
                style={{ gridTemplateColumns: `repeat(${categories.length}, minmax(0, 1fr))` }}
              >
                {categories.map(([name]) => {
                  const meta = CATEGORY_META[name];
                  const Icon = meta?.icon ?? Layers;
                  return (
                    <TabsTrigger key={name} value={name} className="flex items-center gap-2 py-3">
                      <Icon className="w-4 h-4" />
                      <span className="hidden sm:inline">{name}</span>
                      <span className="sm:hidden">{meta?.short ?? name}</span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              {categories.map(([name, items]) => (
                <TabsContent key={name} value={name} className="space-y-8">
                  <div className="text-center mb-12">
                    <h2 className="font-display font-bold text-4xl md:text-5xl mb-4">{name}</h2>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                      {CATEGORY_META[name]?.blurb ?? "Book a session with our production team"}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((service) => (
                      <ServiceCard key={service.id} service={service} category={categoryKey(name)} />
                    ))}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          )}
        </section>

        {/* Add-Ons Section */}
        {addOns.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-secondary/20 py-24 mb-32"
          >
            <div className="container px-4 md:px-8">
              <div className="max-w-4xl mx-auto">
                <h2 className="font-display font-bold text-3xl md:text-4xl mb-8 text-center">
                  Optional <span className="text-primary">Add-Ons</span>
                </h2>
                <p className="text-center text-muted-foreground mb-12">
                  Enhance your booking with these additional services
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addOns.map((addon) => (
                    <Card key={addon.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6 flex items-center justify-between gap-4">
                        <div>
                          <h3 className="font-semibold mb-1">{addon.name}</h3>
                          {addon.description && (
                            <p className="text-sm text-muted-foreground">{addon.description}</p>
                          )}
                        </div>
                        <div className="text-right whitespace-nowrap">
                          <p className="font-bold text-primary">{formatPrice(addon)}</p>
                          {addon.unit && <p className="text-xs text-muted-foreground">{addon.unit}</p>}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          </motion.section>
        )}

        {/* CTA Section */}
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="container px-4 md:px-8 mb-32"
        >
          <div className="bg-gradient-to-br from-primary/10 via-secondary/10 to-background rounded-2xl p-12 md:p-16 text-center">
            <h2 className="font-display font-bold text-3xl md:text-5xl mb-6">
              Need a Custom Package?
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Have a unique project in mind? Let's discuss a tailored solution that fits your needs and budget.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/contact">
                <Button size="lg" className="text-lg">Contact Us</Button>
              </Link>
              <Link href="/work">
                <Button size="lg" variant="outline" className="text-lg">View Our Work</Button>
              </Link>
            </div>
          </div>
        </motion.section>
      </main>

      <Footer />
    </div>
  );
}
