import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "../drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

async function seed() {
  console.log("Seeding CMS content...");

  // Hero Sections
  const heroes = [
    { pageSlug: 'home', heading: 'We Don\'t Just Build Brands. We Make Them Bloom.', subheading: 'Creative Agency', description: 'Pixel Bloom is a full-service creative agency specializing in brand strategy, digital marketing, and content production. We help businesses grow through strategic storytelling and visual excellence.', ctaText: 'Start Your Project', ctaLink: '/contact', backgroundType: 'gradient', backgroundValue: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)', isActive: true },
    { pageSlug: 'about', heading: 'The Story Behind the Bloom', subheading: 'About Us', description: 'Founded with a passion for creative excellence, Pixel Bloom has grown into a trusted partner for brands seeking authentic growth and meaningful connections.', ctaText: 'Our Services', ctaLink: '/services', backgroundType: 'color', backgroundValue: '#1a1a2e', isActive: true },
    { pageSlug: 'work', heading: 'Our Creative Portfolio', subheading: 'Selected Work', description: 'Explore our collection of brand transformations, campaigns, and creative projects that have helped businesses bloom.', ctaText: 'Start a Project', ctaLink: '/contact', backgroundType: 'color', backgroundValue: '#1a1a2e', isActive: true },
    { pageSlug: 'blog', heading: 'Insights & Ideas', subheading: 'The Bloom Blog', description: 'Thoughts on branding, marketing, creativity, and the ever-evolving digital landscape.', ctaText: 'Subscribe', ctaLink: '#newsletter', backgroundType: 'color', backgroundValue: '#1a1a2e', isActive: true },
    { pageSlug: 'contact', heading: 'Let\'s Create Something Beautiful', subheading: 'Get In Touch', description: 'Ready to transform your brand? We\'d love to hear about your project and explore how we can help you bloom.', ctaText: 'Book a Call', ctaLink: '/booking', backgroundType: 'color', backgroundValue: '#1a1a2e', isActive: true },
    { pageSlug: 'services', heading: 'Services That Drive Growth', subheading: 'What We Do', description: 'From brand strategy to content production, we offer comprehensive creative services designed to help your business thrive.', ctaText: 'Get Started', ctaLink: '/contact', backgroundType: 'color', backgroundValue: '#1a1a2e', isActive: true },
    { pageSlug: 'strategy', heading: 'Strategic Thinking, Creative Execution', subheading: 'Our Approach', description: 'We use the BLOOM Framework to develop strategies that are rooted in insight and designed for impact.', ctaText: 'Learn More', ctaLink: '#process', backgroundType: 'color', backgroundValue: '#1a1a2e', isActive: true },
    { pageSlug: 'production', heading: 'Production Hub', subheading: 'Create With Us', description: 'Professional audio, video, and content production services. Book your session and bring your vision to life.', ctaText: 'Browse Services', ctaLink: '#services', backgroundType: 'color', backgroundValue: '#1a1a2e', isActive: true },
  ];

  for (const hero of heroes) {
    await db.insert(schema.heroSections).values(hero).onDuplicateKeyUpdate({ set: { heading: hero.heading, subheading: hero.subheading, description: hero.description } });
  }
  console.log(`  ✓ ${heroes.length} hero sections`);

  // FAQs
  const faqs = [
    { question: 'What services does Pixel Bloom offer?', answer: 'We offer a comprehensive range of creative services including brand strategy, visual identity design, digital marketing, social media management, content production (video, audio, photography), web design, and strategic consulting through our proprietary BLOOM Framework.', category: 'general', sortOrder: 1, isActive: true },
    { question: 'How does the BLOOM Framework work?', answer: 'The BLOOM Framework is our proprietary strategic approach: Break the Pattern (disrupt narratives), Locate the Pain (uncover audience tension), Offer Reframing (reposition the brand), Optimize Identity (align with aspirations), and Move to Action (drive clarity). It ensures every strategy is rooted in insight.', category: 'general', sortOrder: 2, isActive: true },
    { question: 'What is your typical project timeline?', answer: 'Project timelines vary based on scope and complexity. A brand identity project typically takes 4-8 weeks, while a comprehensive brand strategy with implementation can take 8-16 weeks. We\'ll provide a detailed timeline during our initial consultation.', category: 'process', sortOrder: 3, isActive: true },
    { question: 'Do you work with international clients?', answer: 'Yes! While we\'re based in Ghana, we work with clients globally. Our team is experienced in cross-cultural brand communication and we leverage digital tools to collaborate effectively regardless of location.', category: 'general', sortOrder: 4, isActive: true },
    { question: 'How do I get started with Pixel Bloom?', answer: 'Getting started is easy! You can book a free consultation through our website, fill out our contact form, or take our Brand Growth Quiz to help us understand your needs. We\'ll then schedule a discovery call to discuss your project in detail.', category: 'process', sortOrder: 5, isActive: true },
    { question: 'What are your pricing models?', answer: 'We offer flexible pricing models including project-based fees, retainer packages, and production service bookings. Pricing depends on the scope and complexity of your project. Contact us for a custom quote tailored to your needs.', category: 'pricing', sortOrder: 6, isActive: true },
    { question: 'Can I book studio time for production?', answer: 'Absolutely! Our Production Hub offers professional audio recording, video production, photography, and editing services. You can browse available packages and book sessions directly through our website.', category: 'production', sortOrder: 7, isActive: true },
  ];

  for (const faq of faqs) {
    await db.insert(schema.faqs).values(faq).onDuplicateKeyUpdate({ set: { answer: faq.answer } });
  }
  console.log(`  ✓ ${faqs.length} FAQs`);

  // Stats
  const stats = [
    { label: 'Projects Completed', value: '150+', iconName: 'Briefcase', sortOrder: 1, isActive: true },
    { label: 'Happy Clients', value: '80+', iconName: 'Users', sortOrder: 2, isActive: true },
    { label: 'Years Experience', value: '5+', iconName: 'Calendar', sortOrder: 3, isActive: true },
    { label: 'Awards Won', value: '12', iconName: 'Award', sortOrder: 4, isActive: true },
  ];

  for (const stat of stats) {
    await db.insert(schema.stats).values(stat).onDuplicateKeyUpdate({ set: { value: stat.value } });
  }
  console.log(`  ✓ ${stats.length} stats`);

  // Social Links
  const socials = [
    { platform: 'Instagram', url: 'https://instagram.com/pixelbloom', iconName: 'Instagram', sortOrder: 1, isActive: true },
    { platform: 'Twitter', url: 'https://twitter.com/pixelbloom', iconName: 'Twitter', sortOrder: 2, isActive: true },
    { platform: 'LinkedIn', url: 'https://linkedin.com/company/pixelbloom', iconName: 'Linkedin', sortOrder: 3, isActive: true },
    { platform: 'YouTube', url: 'https://youtube.com/@pixelbloom', iconName: 'Youtube', sortOrder: 4, isActive: true },
    { platform: 'TikTok', url: 'https://tiktok.com/@pixelbloom', iconName: 'Music', sortOrder: 5, isActive: true },
  ];

  for (const social of socials) {
    await db.insert(schema.socialLinks).values(social).onDuplicateKeyUpdate({ set: { url: social.url } });
  }
  console.log(`  ✓ ${socials.length} social links`);

  // Process Steps
  const steps = [
    { pageSlug: 'strategy', title: 'Discovery & Research', description: 'We dive deep into your brand, industry, and audience to uncover insights that will drive our strategy.', iconName: 'Search', sortOrder: 1, isActive: true },
    { pageSlug: 'strategy', title: 'Strategy Development', description: 'Using the BLOOM Framework, we craft a comprehensive strategy tailored to your unique challenges and goals.', iconName: 'Lightbulb', sortOrder: 2, isActive: true },
    { pageSlug: 'strategy', title: 'Creative Execution', description: 'Our team brings the strategy to life through compelling visuals, content, and campaigns.', iconName: 'Palette', sortOrder: 3, isActive: true },
    { pageSlug: 'strategy', title: 'Launch & Optimize', description: 'We launch your campaigns and continuously optimize based on performance data and audience feedback.', iconName: 'Rocket', sortOrder: 4, isActive: true },
    { pageSlug: 'home', title: 'Break the Pattern', description: 'We disrupt the ordinary narratives in your industry to make your brand stand out.', iconName: 'Zap', sortOrder: 1, isActive: true },
    { pageSlug: 'home', title: 'Locate the Pain', description: 'We uncover the real tensions and needs of your audience to create authentic connections.', iconName: 'Target', sortOrder: 2, isActive: true },
    { pageSlug: 'home', title: 'Offer Reframing', description: 'We reposition your brand in a way that resonates deeply with your target market.', iconName: 'RefreshCw', sortOrder: 3, isActive: true },
    { pageSlug: 'home', title: 'Move to Action', description: 'We create clear pathways that drive your audience to take meaningful action.', iconName: 'ArrowRight', sortOrder: 4, isActive: true },
  ];

  for (const step of steps) {
    await db.insert(schema.processSteps).values(step).onDuplicateKeyUpdate({ set: { description: step.description } });
  }
  console.log(`  ✓ ${steps.length} process steps`);

  // Page Sections
  const pageSections = [
    { pageSlug: 'home', sectionKey: 'intro', sectionType: 'content', title: 'Why Pixel Bloom?', subtitle: 'Creative Excellence', description: 'We combine strategic thinking with creative execution to deliver results that matter. Our approach is rooted in understanding your audience and crafting stories that resonate.', isActive: true, sortOrder: 1 },
    { pageSlug: 'about', sectionKey: 'mission', sectionType: 'content', title: 'Our Mission', subtitle: 'What Drives Us', description: 'To empower brands with strategic creativity that drives authentic growth and meaningful connections. We believe every brand has a story worth telling, and we\'re here to help tell it.', isActive: true, sortOrder: 1 },
    { pageSlug: 'about', sectionKey: 'vision', sectionType: 'content', title: 'Our Vision', subtitle: 'Where We\'re Going', description: 'To be Africa\'s most innovative creative agency, setting new standards for brand storytelling and digital excellence across the continent and beyond.', isActive: true, sortOrder: 2 },
    { pageSlug: 'about', sectionKey: 'values', sectionType: 'content', title: 'Our Values', subtitle: 'What We Stand For', description: 'Creativity, Authenticity, Excellence, Collaboration, and Impact. These values guide everything we do, from strategy to execution.', isActive: true, sortOrder: 3 },
  ];

  for (const section of pageSections) {
    await db.insert(schema.pageSections).values(section).onDuplicateKeyUpdate({ set: { description: section.description } });
  }
  console.log(`  ✓ ${pageSections.length} page sections`);

  // Settings
  const settings = [
    { settingKey: 'site_name', settingValue: 'Pixel Bloom', settingType: 'text', category: 'general', label: 'Site Name', description: 'The name of the website' },
    { settingKey: 'site_tagline', settingValue: 'Creative Agency', settingType: 'text', category: 'general', label: 'Tagline', description: 'Short tagline for the site' },
    { settingKey: 'contact_email', settingValue: 'hello@pixelbloom.com', settingType: 'email', category: 'contact', label: 'Contact Email', description: 'Primary contact email' },
    { settingKey: 'contact_phone', settingValue: '+233 XX XXX XXXX', settingType: 'text', category: 'contact', label: 'Phone Number', description: 'Primary phone number' },
    { settingKey: 'contact_address', settingValue: 'Accra, Ghana', settingType: 'text', category: 'contact', label: 'Address', description: 'Office address' },
    { settingKey: 'currency_default', settingValue: 'GHS', settingType: 'text', category: 'pricing', label: 'Default Currency', description: 'Default currency for pricing' },
  ];

  for (const setting of settings) {
    await db.insert(schema.siteSettings).values(setting).onDuplicateKeyUpdate({ set: { settingValue: setting.settingValue } });
  }
  console.log(`  ✓ ${settings.length} settings`);

  // Sample services
  const services = [
    { title: 'Brand Strategy', slug: 'brand-strategy', description: 'Comprehensive brand strategy development using our proprietary BLOOM Framework. We help you define your brand\'s purpose, positioning, and personality.', icon: 'Lightbulb', features: JSON.stringify(['Brand Audit', 'Market Research', 'Competitive Analysis', 'Brand Positioning', 'Messaging Framework']), active: true, sortOrder: 1 },
    { title: 'Visual Identity', slug: 'visual-identity', description: 'Create a distinctive visual identity that captures your brand\'s essence and resonates with your audience across all touchpoints.', icon: 'Palette', features: JSON.stringify(['Logo Design', 'Color Palette', 'Typography', 'Brand Guidelines', 'Collateral Design']), active: true, sortOrder: 2 },
    { title: 'Digital Marketing', slug: 'digital-marketing', description: 'Data-driven digital marketing strategies that increase visibility, engagement, and conversions across all digital channels.', icon: 'TrendingUp', features: JSON.stringify(['Social Media Marketing', 'Content Strategy', 'SEO/SEM', 'Email Marketing', 'Analytics & Reporting']), active: true, sortOrder: 3 },
    { title: 'Content Production', slug: 'content-production', description: 'Professional content creation including video production, photography, audio recording, and graphic design.', icon: 'Video', features: JSON.stringify(['Video Production', 'Photography', 'Audio Recording', 'Graphic Design', 'Motion Graphics']), active: true, sortOrder: 4 },
    { title: 'Web Design & Development', slug: 'web-design', description: 'Beautiful, functional websites and web applications that deliver exceptional user experiences and drive business results.', icon: 'Globe', features: JSON.stringify(['UI/UX Design', 'Responsive Development', 'E-commerce', 'CMS Integration', 'Performance Optimization']), active: true, sortOrder: 5 },
    { title: 'Social Media Management', slug: 'social-media', description: 'Strategic social media management that builds communities, drives engagement, and amplifies your brand voice.', icon: 'Share2', features: JSON.stringify(['Content Calendar', 'Community Management', 'Influencer Partnerships', 'Paid Social', 'Analytics']), active: true, sortOrder: 6 },
  ];

  for (const service of services) {
    await db.insert(schema.services).values(service).onDuplicateKeyUpdate({ set: { description: service.description } });
  }
  console.log(`  ✓ ${services.length} services`);

  // Admin user
  const bcrypt = await import("bcryptjs");
  const hashedPassword = await bcrypt.hash("pixelbloom2024", 10);
  await db.insert(schema.adminUsers).values({
    username: 'admin',
    password: hashedPassword,
    email: 'admin@pixelbloom.com',
    name: 'Admin',
    role: 'admin',
  }).onDuplicateKeyUpdate({ set: { password: hashedPassword } });
  console.log("  ✓ Admin user (admin / pixelbloom2024)");

  console.log("\n✅ CMS seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
