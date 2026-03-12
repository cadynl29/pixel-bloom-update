import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import SEO, { createBreadcrumbSchema, createArticleSchema } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Link, useParams } from "wouter";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { motion } from "framer-motion";
import { Streamdown } from 'streamdown';

export default function BlogPost() {
  const params = useParams<{ slug: string }>();
  const { data: post, isLoading } = trpc.blog.getBySlug.useQuery(
    { slug: params.slug || '' },
    { enabled: !!params.slug }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation variant="dark" />
        <div className="pt-32 container px-4 md:px-8 max-w-4xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-secondary w-3/4 rounded" />
            <div className="aspect-video bg-secondary rounded" />
            <div className="space-y-3">
              <div className="h-4 bg-secondary rounded" />
              <div className="h-4 bg-secondary w-5/6 rounded" />
              <div className="h-4 bg-secondary w-4/6 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation variant="dark" />
        <div className="pt-32 container px-4 md:px-8 text-center">
          <h1 className="text-4xl font-bold mb-4">Post Not Found</h1>
          <Link href="/blog">
            <Button variant="outline"><ArrowLeft className="mr-2 w-4 h-4" /> Back to Blog</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEO
        title={`${post.title} | Pixel Bloom Blog - Creative Agency Ghana`}
        description={post.excerpt
          ? `${post.excerpt.substring(0, 155)}`
          : `Read ${post.title} on the Pixel Bloom blog. Insights on creative production, brand strategy, digital marketing, and photography from Ghana's leading agency.`
        }
        keywords={`${post.title}, ${post.category || 'creative agency blog'}, digital marketing Ghana, brand strategy Africa, photography tips, video production Ghana, Pixel Bloom blog, ${Array.isArray(post.tags) ? post.tags.join(', ') : ''}`}
        canonical={`/blog/${post.slug || post.id}`}
        ogImage={post.image || undefined}
        ogType="article"
        author={post.author || 'Pixel Bloom'}
        publishedTime={post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined}
        modifiedTime={post.updatedAt ? new Date(post.updatedAt).toISOString() : undefined}
        jsonLd={[
          createBreadcrumbSchema([
            { name: 'Home', url: '/' },
            { name: 'Blog', url: '/blog' },
            { name: post.title, url: `/blog/${post.slug || post.id}` },
          ]),
          createArticleSchema({
            title: post.title,
            description: post.excerpt || post.title,
            image: post.image || undefined,
            url: `/blog/${post.slug || post.id}`,
            publishedDate: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
            modifiedDate: post.updatedAt ? new Date(post.updatedAt).toISOString() : undefined,
            author: post.author || 'Pixel Bloom',
            tags: Array.isArray(post.tags) ? post.tags : [],
          }),
        ]}
      />
      <Navigation variant="dark" />

      <main className="pt-32 pb-24">
        <article className="container px-4 md:px-8 max-w-4xl mx-auto">
          <Link href="/blog">
            <Button variant="ghost" className="mb-8"><ArrowLeft className="mr-2 w-4 h-4" /> Back to Blog</Button>
          </Link>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {post.category && <p className="text-primary font-medium tracking-widest uppercase text-sm mb-4">{post.category}</p>}
            <h1 className="font-display font-bold text-3xl md:text-5xl tracking-tighter mb-6">{post.title}</h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-8">
              {post.author && <span className="flex items-center gap-1"><User className="w-4 h-4" /> {post.author}</span>}
              {post.createdAt && <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {new Date(post.createdAt).toLocaleDateString()}</span>}

            </div>

            {post.image && (
              <div className="aspect-video overflow-hidden bg-secondary mb-10">
                <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
              </div>
            )}

            <div className="prose prose-lg max-w-none prose-headings:font-display prose-headings:font-bold prose-a:text-primary">
              {post.content ? (
                <Streamdown>{post.content}</Streamdown>
              ) : (
                <p className="text-muted-foreground">Content coming soon...</p>
              )}
            </div>
          </motion.div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
