# Pixel Bloom - Official Website TODO

## Core Setup
- [x] GitHub repository cloned and all code integrated
- [x] Project initialized with db, server, user features
- [x] All dependencies installed (bcryptjs, etc.)
- [x] TypeScript errors fixed (Markdown, AIChatBox, ComponentShowcase)
- [x] Database migrations run (25+ tables created)
- [x] Default admin user created (username: admin)

## Database Schema (25+ tables)
- [x] users
- [x] bookings
- [x] exchange_rates
- [x] audio_tracks
- [x] availability_slots
- [x] portfolio
- [x] team
- [x] blog
- [x] case_studies
- [x] services
- [x] testimonials
- [x] settings
- [x] admin_users
- [x] contact_submissions
- [x] newsletter_subscribers
- [x] production_services
- [x] hero_sections
- [x] content_blocks
- [x] faq_items
- [x] pricing_plans
- [x] social_links
- [x] menu_items
- [x] page_sections
- [x] site_settings
- [x] faqs
- [x] stats
- [x] process_steps
- [x] navigation_items
- [x] footer_sections
- [x] models
- [x] model_gallery

## Server-Side Routers
- [x] adminAuth router (JWT-based admin authentication)
- [x] portfolio router
- [x] blog router
- [x] team router
- [x] testimonials router
- [x] contact router
- [x] newsletter router
- [x] productionServices router
- [x] audioTracks router
- [x] bookings router
- [x] exchangeRate router
- [x] cms router
- [x] settings router
- [x] services router
- [x] upload router (S3 storage)
- [x] caseStudies router
- [x] models router

## Public-Facing Pages (16 pages)
- [x] Home page (split hero, services, portfolio grid, FAQ)
- [x] About page
- [x] Work/Portfolio page (filterable grid)
- [x] Portfolio item detail page
- [x] Services page
- [x] Service detail page
- [x] Models page (filterable by gender)
- [x] Model detail page
- [x] Blog page
- [x] Blog post detail page
- [x] Production Hub page (Photography, Video, Music tabs)
- [x] Booking page
- [x] Contact page
- [x] Quiz page (8-question brand assessment)
- [x] Case Studies page
- [x] Case Study detail page
- [x] Privacy Policy page
- [x] Terms of Service page
- [x] Cookie Policy page
- [x] 404 Not Found page

## Admin Panel (12 sections)
- [x] Admin login page (JWT authentication)
- [x] Admin dashboard
- [x] Portfolio management
- [x] Blog management
- [x] Team management
- [x] Testimonials management
- [x] Models management (with gallery)
- [x] Production services management
- [x] Audio tracks management
- [x] Bookings management
- [x] CMS content management
- [x] Settings management
- [x] Contact submissions management

## Features
- [x] Image upload system (drag-and-drop, S3 storage)
- [x] Background audio player
- [x] Custom animated cursor
- [x] Lazy-loading images
- [x] Lightbox gallery viewer
- [x] Mobile bottom tab navigation
- [x] Newsletter subscription
- [x] Contact form
- [x] Booking system with pricing
- [x] Exchange rate integration (GHS/USD)
- [x] Brand quiz (8 questions)
- [x] SEO optimization (meta tags, OG, Twitter Cards, JSON-LD)
- [x] Dynamic sitemap.xml
- [x] robots.txt
- [x] Security hardening (Helmet, rate limiting, input sanitization)

## Testing
- [x] 49 tests passing (routers.test.ts, auth.logout.test.ts, security.test.ts)

## Image Fix Tasks
- [ ] Audit database for portfolio, team, testimonials, models, blog image URLs
- [ ] Check GitHub repo for seed data / original image assets
- [ ] Upload all images to CDN via manus-upload-file --webdev
- [ ] Seed database with correct CDN image URLs for all sections
- [ ] Verify images display on: Home, About (team), Work (portfolio), Models, Blog pages

## Bug Fixes (Round 2)
- [x] Fix favicon to use the real Pixel Bloom logo PNG (already correctly set to Pixel Bloom logo)
- [x] Fix all broken/missing images across the site — all 22 images confirmed loading (CDN 200 OK)
- [x] Fix Work page portfolio detail view to show full uncropped images (changed from aspect-video/object-cover to h-auto/object-contain)
- [x] Fix lazy-loading black boxes — changed LazyImage to eager loading

## Bug Fixes (Round 3)
- [x] Fix testimonials admin panel — fixed field name mismatch (image→photo), switched to getAllAdmin query, removed unsupported 'featured' field, full CRUD now working

## Bug Fixes (Round 4)
- [x] Fix Vite HMR WebSocket error — added hmr: { clientPort: 443, protocol: 'wss' } to vite.config.ts

## SEO Overhaul (Comprehensive)
- [x] Research and compile target keywords for Ghana/West Africa creative agency market
- [x] Rewrite SEO component with full per-page meta tags, OG, Twitter Cards, canonical URLs
- [x] Add JSON-LD structured data: LocalBusiness, Organization, WebSite, BreadcrumbList
- [x] Add JSON-LD for Service, FAQPage, Article, Person schemas on relevant pages
- [x] Optimize all page titles and meta descriptions with primary keywords (Home, About, Work, Services, Models, Blog, Contact, ProductionHub, PortfolioDetail, BlogPost, ServiceDetail)
- [x] Add keyword-rich alt text to all images (Work grid, Models cards, PortfolioDetail)
- [x] Implement dynamic sitemap.xml endpoint (46 URLs: static + portfolio + blog + models + services with image metadata)
- [x] Improve robots.txt with correct canonical domain, sitemap URL, and crawl directives
- [x] Add preconnect/prefetch hints for performance (Core Web Vitals) in index.html
- [x] Add geo meta tags for Ghana/West Africa targeting (geo.region, geo.placename, geo.position, ICBM)
- [x] Add hreflang for en-GH targeting
- [x] Add FAQ schema on homepage (6 Q&As for rich snippets)
- [x] Add Article schema on BlogPost pages
- [x] Add CreativeWork schema on PortfolioDetail pages
- [x] Add Service schemas on Services and ServiceDetail pages

## Railway Deployment Prep
- [x] Swap storage.ts from Manus internal S3 to Cloudflare R2 (AWS S3-compatible SDK)
- [x] Add R2 environment variables to the project
- [x] Add railway.toml deployment config
- [x] Add .env.example for Railway setup reference
- [x] Add /api/health endpoint for Railway health checks
- [ ] Push all changes to GitHub
