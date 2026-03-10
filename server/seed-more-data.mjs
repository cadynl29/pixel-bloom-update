import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "../drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

async function seedMore() {
  try {
    // Add more portfolio items including Photography
    console.log("📝 Adding more portfolio items...");
    await db.insert(schema.portfolio).values([
      {
        title: "Golden Hour Portraits",
        category: "Photography",
        description: "A stunning portrait series capturing the beauty of golden hour light with natural, authentic expressions.",
        image: "/images/case-study-1.jpg",
        client: "Vogue Africa",
        year: "2025",
        tags: JSON.stringify(["Photography", "Portraits", "Editorial"]),
        featured: false,
        showOnHomepage: true,
        sortOrder: 4,
      },
      {
        title: "Accra Street Style",
        category: "Photography",
        description: "Documentary photography series showcasing the vibrant street fashion culture of Accra.",
        image: "/images/case-study-2.jpg",
        client: "Style Magazine",
        year: "2024",
        tags: JSON.stringify(["Photography", "Street Style", "Documentary"]),
        featured: false,
        showOnHomepage: true,
        sortOrder: 5,
      },
      {
        title: "Afrobeats Rising",
        category: "Video Production",
        description: "Music video production for emerging Afrobeats artists, blending traditional and modern visual aesthetics.",
        image: "/images/case-study-3.jpg",
        client: "Universal Music Africa",
        year: "2025",
        tags: JSON.stringify(["Music Video", "Afrobeats", "Production"]),
        featured: false,
        showOnHomepage: true,
        sortOrder: 6,
      },
      {
        title: "EcoTech Brand Revival",
        category: "Brand Strategy",
        description: "Complete brand overhaul for a sustainable technology company, including visual identity and messaging framework.",
        image: "/images/case-study-1.jpg",
        client: "EcoTech Solutions",
        year: "2024",
        tags: JSON.stringify(["Branding", "Sustainability", "Tech"]),
        featured: false,
        showOnHomepage: false,
        sortOrder: 7,
      },
      {
        title: "Pulse Social Campaign",
        category: "Digital Marketing",
        description: "Multi-platform social media campaign that achieved 500% engagement growth in 3 months.",
        image: "/images/case-study-2.jpg",
        client: "Pulse Ghana",
        year: "2024",
        tags: JSON.stringify(["Social Media", "Campaign", "Growth"]),
        featured: false,
        showOnHomepage: false,
        sortOrder: 8,
      },
    ]);
    console.log("✅ Additional portfolio items seeded");

    // Add more testimonials
    console.log("📝 Adding more testimonials...");
    await db.insert(schema.testimonials).values([
      {
        name: "Kwame Asante",
        company: "Asante Group",
        role: "CEO",
        content: "Pixel Bloom transformed our brand identity completely. Their strategic approach to storytelling helped us connect with our audience on a deeper level. Highly recommended!",
        rating: 5,
        active: true,
        sortOrder: 4,
      },
      {
        name: "Ama Serwaa",
        company: "Serwaa Fashion",
        role: "Creative Director",
        content: "The video production quality exceeded our expectations. The team understood our vision perfectly and delivered content that truly represents our brand.",
        rating: 5,
        active: true,
        sortOrder: 5,
      },
    ]);
    console.log("✅ Additional testimonials seeded");

    console.log("🎉 All additional data seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

seedMore();
