import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SEO, { createBreadcrumbSchema, createCreativeWorkSchema, SITE_URL } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Link, useParams } from "wouter";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { motion } from "framer-motion";

export default function PortfolioDetail() {
  const params = useParams<{ id: string }>();
  const { data: project, isLoading } = trpc.portfolio.getById.useQuery(
    { id: Number(params.id) },
    { enabled: !!params.id }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation variant="dark" />
        <div className="pt-32 container px-4 md:px-8">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-secondary w-1/3 rounded" />
            <div className="aspect-video bg-secondary rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation variant="dark" />
        <div className="pt-32 container px-4 md:px-8 text-center">
          <h1 className="text-4xl font-bold mb-4">Project Not Found</h1>
          <Link href="/work">
            <Button variant="outline"><ArrowLeft className="mr-2 w-4 h-4" /> Back to Work</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEO
        title={`${project.title} | ${project.category || 'Creative Production'} - Pixel Bloom Ghana`}
        description={project.description
          ? `${project.description.substring(0, 140)} | Creative production by Pixel Bloom, Ghana's leading agency.`
          : `${project.title} — a ${project.category || 'creative production'} project by Pixel Bloom, Ghana's leading creative agency. ${project.client ? `Client: ${project.client}.` : ''} Explore our portfolio.`
        }
        keywords={`${project.title}, ${project.category || 'creative production'} Ghana, ${project.client ? project.client + ' campaign,' : ''} portfolio Ghana, creative agency work Accra, Pixel Bloom portfolio, ${Array.isArray(project.tags) ? project.tags.join(', ') : ''}`}
        canonical={`/work/${project.id}`}
        ogImage={project.image || undefined}
        ogType="article"
        jsonLd={[
          createBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Work', url: '/work' },
            { name: project.title, url: `/work/${project.id}` },
          ]),
          createCreativeWorkSchema({
            name: project.title,
            description: project.description || `${project.title} — creative production by Pixel Bloom`,
            image: project.image || undefined,
            url: `/work/${project.id}`,
            genre: project.category || 'Commercial Photography',
          }),
        ]}
      />
      <Navigation variant="dark" />

      <main className="pt-32 pb-24">
        <div className="container px-4 md:px-8">
          <Link href="/work">
            <Button variant="ghost" className="mb-8"><ArrowLeft className="mr-2 w-4 h-4" /> Back to Work</Button>
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
              <div className="lg:col-span-2">
                <div className="overflow-hidden bg-secondary mb-8 rounded-sm">
                  {project.image ? (
                    <img src={project.image} alt={project.title} className="w-full h-auto object-contain" />
                  ) : (
                    <div className="w-full aspect-video flex items-center justify-center text-muted-foreground">No Image</div>
                  )}
                </div>
                {project.description && (
                  <div className="prose max-w-none">
                    <p className="text-lg text-muted-foreground leading-relaxed">{project.description}</p>
                  </div>
                )}
              </div>

              <div className="space-y-8">
                <div>
                  <p className="text-primary font-medium tracking-widest uppercase text-sm mb-2">{project.category}</p>
                  <h1 className="font-display font-bold text-3xl md:text-4xl mb-4">{project.title}</h1>
                  {project.client && <p className="text-muted-foreground">Client: {project.client}</p>}
                </div>

                {project.tags && (
                  <div>
                    <h3 className="font-semibold mb-3">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {(Array.isArray(project.tags) ? project.tags : []).map((tag: string) => (
                        <span key={tag} className="px-3 py-1 bg-secondary text-sm">{tag}</span>
                      ))}
                    </div>
                  </div>
                )}


              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
