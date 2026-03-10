import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "../drizzle/schema.ts";
import bcrypt from "bcryptjs";

async function seedData() {
  const db = drizzle(process.env.DATABASE_URL);
  console.log("🌱 Seeding sample data...");

  try {
    // === ADMIN USER ===
    console.log("📝 Creating admin user...");
    const hashedPassword = await bcrypt.hash("CowlCady@18", 10);
    try {
      await db.insert(schema.adminUsers).values({
        username: "pixelbloomadmin",
        password: hashedPassword,
        email: "admin@pixelbloom.com",
        role: "admin",
        active: true,
      });
      console.log("✅ Admin user created: pixelbloomadmin");
    } catch (e) {
      console.log("ℹ️  Admin user already exists");
    }

    // === TEAM MEMBERS ===
    console.log("📝 Seeding team members...");
    await db.insert(schema.team).values([
      {
        name: "Alex Morgan",
        role: "Creative Director",
        bio: "With over 15 years of experience in creative direction, Alex leads our vision and ensures every project exceeds expectations.",
        photo: "/images/team-1.jpg",
        linkedin: "https://linkedin.com/in/alexmorgan",
        twitter: "https://twitter.com/alexmorgan",
        sortOrder: 1,
        active: true,
      },
      {
        name: "Sarah Chen",
        role: "Lead Producer",
        bio: "Sarah brings technical excellence and production expertise to every project, managing our production pipeline with precision.",
        photo: "/images/team-2.jpg",
        linkedin: "https://linkedin.com/in/sarahchen",
        sortOrder: 2,
        active: true,
      },
      {
        name: "Marcus Johnson",
        role: "Head of Strategy",
        bio: "Marcus combines data-driven insights with creative thinking to develop strategies that drive real business results.",
        photo: "/images/team-3.jpg",
        linkedin: "https://linkedin.com/in/marcusjohnson",
        sortOrder: 3,
        active: true,
      },
    ]);
    console.log("✅ Team members seeded");

    // === SERVICES ===
    console.log("📝 Seeding services...");
    await db.insert(schema.services).values([
      {
        title: "Production",
        slug: "production",
        description:
          "High-end commercial video production, photography, and post-production services that tell your brand's story with cinematic quality.",
        icon: "video",
        features: JSON.stringify([
          "Commercial Video Production",
          "Photography",
          "Post-Production",
          "Motion Graphics",
          "Color Grading",
        ]),
        image: "/images/video-production-service.jpg",
        active: true,
        sortOrder: 1,
      },
      {
        title: "Marketing",
        slug: "marketing",
        description:
          "Data-driven digital marketing strategies, social media management, and paid advertising campaigns to grow your audience.",
        icon: "trending-up",
        features: JSON.stringify([
          "Digital Marketing Strategy",
          "Social Media Management",
          "Paid Advertising",
          "Content Marketing",
          "Analytics & Reporting",
        ]),
        image: "/images/digital-marketing-service.jpg",
        active: true,
        sortOrder: 2,
      },
      {
        title: "Creative Strategy",
        slug: "creative-strategy",
        description:
          "Brand identity development, creative direction, and campaign planning that positions your brand outside the box.",
        icon: "lightbulb",
        features: JSON.stringify([
          "Brand Identity Development",
          "Creative Direction",
          "Campaign Planning",
          "Brand Guidelines",
          "Market Positioning",
        ]),
        image: "/images/marketing-strategy.jpg",
        active: true,
        sortOrder: 3,
      },
      {
        title: "Digital Experience",
        slug: "digital-experience",
        description:
          "Web design, development, and interactive experiences that convert visitors into loyal customers.",
        icon: "monitor",
        features: JSON.stringify([
          "Web Design",
          "Web Development",
          "UX/UI Design",
          "Interactive Experiences",
          "E-commerce Solutions",
        ]),
        image: "/images/web-digital-service.jpg",
        active: true,
        sortOrder: 4,
      },
    ]);
    console.log("✅ Services seeded");

    // === TESTIMONIALS ===
    console.log("📝 Seeding testimonials...");
    await db.insert(schema.testimonials).values([
      {
        name: "Sarah Mitchell",
        role: "CMO",
        company: "Lumina Fashion",
        content:
          "Pixel Bloom transformed our brand identity with their exceptional creative vision. The video campaign they produced exceeded all expectations and drove a 300% increase in engagement.",
        rating: 5,
        photo: "/images/team-1.jpg",
        project: "Lumina Fashion Week Campaign",
        active: true,
        sortOrder: 1,
      },
      {
        name: "Marcus Chen",
        role: "Founder & CEO",
        company: "Quantum X",
        content:
          "Working with Pixel Bloom was a game-changer for our product launch. Their strategic approach and production quality helped us make a massive impact in a crowded market.",
        rating: 5,
        photo: "/images/team-2.jpg",
        project: "Quantum X Launch Event",
        active: true,
        sortOrder: 2,
      },
      {
        name: "Elena Rodriguez",
        role: "Brand Director",
        company: "Solstice Lifestyle",
        content:
          "The team at Pixel Bloom doesn't just execute—they innovate. Their multi-platform campaign captured our brand essence perfectly and resonated with our audience authentically.",
        rating: 5,
        photo: "/images/team-3.jpg",
        project: "Solstice Lifestyle Brand Campaign",
        active: true,
        sortOrder: 3,
      },
    ]);
    console.log("✅ Testimonials seeded");

    // === PORTFOLIO ===
    console.log("📝 Seeding portfolio items...");
    await db.insert(schema.portfolio).values([
      {
        title: "Lumina Fashion Week",
        category: "Video Production",
        description:
          "A cinematic campaign showcasing the latest collection with stunning visuals and dynamic storytelling.",
        image: "/images/case-study-1.jpg",
        client: "Lumina Fashion",
        year: "2025",
        tags: JSON.stringify(["Fashion", "Video", "Campaign"]),
        featured: true,
        showOnHomepage: true,
        sortOrder: 1,
      },
      {
        title: "Quantum X Launch",
        category: "Brand Strategy",
        description:
          "Complete brand identity and launch campaign for a revolutionary tech product.",
        image: "/images/case-study-2.jpg",
        client: "Quantum X",
        year: "2025",
        tags: JSON.stringify(["Tech", "Branding", "Launch"]),
        featured: true,
        showOnHomepage: true,
        sortOrder: 2,
      },
      {
        title: "Solstice Lifestyle",
        category: "Digital Marketing",
        description:
          "Multi-platform campaign celebrating authentic moments and diverse stories.",
        image: "/images/case-study-3.jpg",
        client: "Solstice Lifestyle",
        year: "2024",
        tags: JSON.stringify(["Lifestyle", "Social Media", "Campaign"]),
        featured: true,
        showOnHomepage: true,
        sortOrder: 3,
      },
    ]);
    console.log("✅ Portfolio items seeded");

    // === BLOG POSTS ===
    console.log("📝 Seeding blog posts...");
    const now = new Date();
    await db.insert(schema.blog).values([
      {
        title: "The Future of Video Marketing in 2025",
        slug: "future-of-video-marketing-2025",
        excerpt:
          "Discover the emerging trends and technologies shaping the future of video marketing.",
        content: `# The Future of Video Marketing in 2025

Video marketing continues to evolve at a rapid pace. Here are the key trends we're seeing:

## 1. Short-Form Content Dominance

Platforms like TikTok and Instagram Reels have proven that short, engaging content wins attention. Brands that master the art of storytelling in 15-60 seconds will have a significant advantage.

## 2. AI-Powered Personalization

Artificial intelligence is enabling brands to create personalized video experiences at scale. From dynamic ad creative to personalized product recommendations in video format, AI is transforming how we connect with audiences.

## 3. Interactive Video

Viewers want to engage, not just watch. Interactive elements like polls, quizzes, and shoppable links within videos are becoming essential for driving engagement and conversions.

## 4. Vertical Video First

Mobile-first means vertical-first. Design for the platform, not against it. The brands that embrace vertical video as a primary format will see better engagement across social platforms.

## Conclusion

The brands that adapt to these trends will thrive in 2025 and beyond. The key is to stay authentic while embracing new formats and technologies.`,
        image: "/images/blog-marketing-trends.jpg",
        category: "Marketing",
        tags: JSON.stringify(["Video", "Marketing", "Trends"]),
        author: "Alex Morgan",
        published: true,
        publishedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
      },
      {
        title: "Behind the Scenes: The Tech of Modern Production",
        slug: "tech-modern-production",
        excerpt:
          "An inside look at the cutting-edge technology powering today's creative productions.",
        content: `# Behind the Scenes: The Tech of Modern Production

Modern production relies on sophisticated technology. Here's what we use at Pixel Bloom:

## Camera Systems

- **RED Komodo 6K** for cinematic quality
- **Sony FX6** for versatility and run-and-gun shooting
- **DJI Ronin 4D** for stabilized, dynamic shots

## Post-Production

- **DaVinci Resolve** for professional color grading
- **Adobe Premiere Pro** for editing
- **After Effects** for motion graphics and VFX

## Workflow

Our entire pipeline is cloud-based, enabling real-time collaboration across teams. We use frame.io for review and approval workflows, ensuring clients can provide feedback efficiently.

## The Result

By combining cutting-edge technology with creative expertise, we deliver productions that look and feel world-class—right here from Accra, Ghana.`,
        image: "/images/blog-production-tech.jpg",
        category: "Production",
        tags: JSON.stringify(["Production", "Technology", "Behind the Scenes"]),
        author: "Sarah Chen",
        published: true,
        publishedAt: new Date(now.getTime() - 22 * 24 * 60 * 60 * 1000),
      },
      {
        title: "Why Brand Strategy Comes Before Design",
        slug: "brand-strategy-before-design",
        excerpt:
          "Understanding why strategic thinking must precede creative execution for lasting brand impact.",
        content: `# Why Brand Strategy Comes Before Design

Great design without strategy is just decoration. Here's why strategy must always come first:

## 1. Define Your Purpose

Before you design anything, you need to know why you exist and who you serve. Purpose drives every creative decision.

## 2. Understand Your Audience

Research and insights inform every design decision. Without understanding your audience's needs, desires, and pain points, design becomes guesswork.

## 3. Position Yourself

Where do you fit in the market? What makes you different? Strategic positioning ensures your brand stands out for the right reasons.

## 4. Create Guidelines

Strategy creates the framework that design brings to life. Brand guidelines ensure consistency across every touchpoint.

## The Result

When strategy and design work together, you get brands that don't just look good—they last. They resonate. They grow.

At Pixel Bloom, every project starts with our BLOOM Framework to ensure strategy drives every creative decision.`,
        image: "/images/blog-brand-storytelling.jpg",
        category: "Strategy",
        tags: JSON.stringify(["Strategy", "Branding", "Design"]),
        author: "Marcus Johnson",
        published: true,
        publishedAt: new Date(now.getTime() - 40 * 24 * 60 * 60 * 1000),
      },
    ]);
    console.log("✅ Blog posts seeded");

    console.log("🎉 All sample data seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    process.exit(1);
  }
}

seedData();
